
import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import { env } from "node:process";

const InputSchema = z.object({
  request: z.string().trim().min(10).max(12000),
});

const RequirementSchema = z.object({
  title: z.string(),
  explanation: z.string(),
  quote: z.string(),
  question: z.string(),
});

const MissingSchema = z.object({
  title: z.string(),
  explanation: z.string(),
  question: z.string(),
});

const ResultSchema = z.object({
  projectTitle: z.string(),
  confirmed: z.array(RequirementSchema),
  unclear: z.array(RequirementSchema),
  missing: z.array(MissingSchema),
});

const confirmedSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      explanation: { type: Type.STRING },
      quote: { type: Type.STRING },
      question: { type: Type.STRING },
    },
    required: ["title", "explanation", "quote", "question"],
    propertyOrdering: ["title", "explanation", "quote", "question"],
  },
};

const missingSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      explanation: { type: Type.STRING },
      question: { type: Type.STRING },
    },
    required: ["title", "explanation", "question"],
    propertyOrdering: ["title", "explanation", "question"],
  },
};


export const analyseWithGemini = createServerFn({ method: "POST" })
  .validator(InputSchema)
  .handler(async ({ data }) => {
    const apiKey = env["GEMINI_API_KEY"];

    if (!apiKey) {
      throw new Error(
        "Gemini API key is missing. Configure GEMINI_API_KEY on the server.",
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are BriefReady, an evidence-based project requirement analyser.

Analyse the following client request:

<CLIENT_REQUEST>
${data.request}
</CLIENT_REQUEST>

Your task is to classify information into three categories.

1. CONFIRMED:
Only include concrete, explicitly stated features, actions, or
functional requirements that the client clearly wants.

Every item MUST contain an exact, verbatim quote copied from the request.

Do NOT classify vague design preferences, subjective adjectives,
or quality expectations as confirmed deliverables.

Examples:
- "Customers can browse the menu" = CONFIRMED.
- "Customers can contact us" = CONFIRMED.
- "Make it modern" = UNCLEAR.
- "Make it attractive" = UNCLEAR.
- "Make it user-friendly" = UNCLEAR.
- "Complete it as soon as possible" = UNCLEAR.

A preference can be explicitly stated but still require clarification.

2. UNCLEAR:
Include subjective preferences, vague expectations, and ambiguous
instructions even when the client explicitly mentions them.
Include details that the client mentions but describes vaguely or incompletely.
Include the exact original wording as a quote and one useful clarification question.

3. MISSING:
Include important project decisions that are not mentioned but are relevant.
Do not assume they are required. Explain why clarification may be useful and suggest a question.

Rules:
- Never invent client decisions, deadlines, features, budgets or technologies.
- Do not classify suggestions as confirmed requirements.
- A vague word such as "modern", "quickly" or "user-friendly" needs clarification.
- Missing information must not be presented as a confirmed requirement.
- Keep questions practical, specific and easy for a client to answer.
- Avoid duplicate questions.
- If the request is too vague, it is acceptable to return zero confirmed requirements.
- Use a short project title based on the request.
- For fields not applicable, return an empty string.

Return only the structured JSON matching the requested schema.
`;

    try {
      const generateForModel = async (model: string) => {
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            return await ai.models.generateContent({
              model,
              contents: prompt,
              config: {
                responseMimeType: "application/json",
                responseJsonSchema: {
                  type: Type.OBJECT,
                  properties: {
                    projectTitle: { type: Type.STRING },
                    confirmed: confirmedSchema,
                    unclear: confirmedSchema,
                    missing: missingSchema,
                  },
                  required: [
                    "projectTitle",
                    "confirmed",
                    "unclear",
                    "missing",
                  ],
                  propertyOrdering: [
                    "projectTitle",
                    "confirmed",
                    "unclear",
                    "missing",
                  ],
                },
              },
            });
          } catch (error) {
            const message =
              error instanceof Error ? error.message : String(error);

            const retryable =
              /503|429|500|502|504|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
                message,
              );

            if (!retryable || attempt === 2) {
              throw error;
            }

            const delay = 1500 * (attempt + 1);

            console.warn(
              `${model} unavailable. Retrying in ${delay}ms...`,
            );

            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }

        throw new Error(`${model} failed after retries.`);
      };

      const response = await (async () => {
        try {
          return await generateForModel("gemini-3.8-flash");
        } catch (primaryError) {
          const message =
            primaryError instanceof Error
              ? primaryError.message
              : String(primaryError);

          const retryable =
            /503|429|500|502|504|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
              message,
            );

          if (!retryable) throw primaryError;

          console.warn("Switching to backup Gemini model.");

          try {
            return await generateForModel("gemini-3.7-flash");
          } catch (backupError) {
            const backupMessage =
              backupError instanceof Error
                ? backupError.message
                : String(backupError);

            const backupRetryable =
              /503|429|500|502|504|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
                backupMessage,
              );

            if (!backupRetryable) throw backupError;

            console.warn("Switching to final fallback model.");

            return await generateForModel("gemini-3.5-flash-lite");
          }
        }
      })();

      if (!response.text) {
        throw new Error("Gemini returned an empty response.");
      }

      const parsed = ResultSchema.parse(JSON.parse(response.text));

      // Keep only evidence that genuinely appears in the original request.
      const confirmed = parsed.confirmed.filter(
        (item) =>
          item.quote.trim().length > 0 &&
          data.request.includes(item.quote),
      );

      const unclear = parsed.unclear.filter(
        (item) =>
          item.quote.trim().length > 0 &&
          data.request.includes(item.quote),
      );

      return {
        projectTitle: parsed.projectTitle || "Project requirements",
        confirmed,
        unclear,
        missing: parsed.missing,
      };
    } catch (error) {
      console.error("BriefReady Gemini analysis error:", error);

      throw new Error(
        "The AI analysis could not be completed. Please try again.",
      );
    }
  });

const BriefInputSchema = z.object({
  projectTitle: z.string().min(1).max(200),
  request: z.string().min(10).max(12000),
  confirmed: z.array(
    z.object({
      title: z.string(),
      explanation: z.string(),
      quote: z.string().optional(),
      question: z.string().optional(),
    }),
  ).max(50),
  unclear: z.array(
    z.object({
      title: z.string(),
      explanation: z.string(),
      quote: z.string().optional(),
      question: z.string().optional(),
    }),
  ).max(50),
  missing: z.array(
    z.object({
      title: z.string(),
      explanation: z.string(),
      question: z.string().optional(),
    }),
  ).max(50),
  questions: z.array(
    z.object({
      text: z.string(),
      priority: z.enum(["High", "Medium", "Low"]),
      resolved: z.boolean(),
      answer: z.string(),
    }),
  ).max(100),
});

const BriefOutputSchema = z.object({
  brief: z.string().min(50).max(20000),
});

export const generateProjectBriefWithGemini = createServerFn({
  method: "POST",
})
  .validator(BriefInputSchema)
  .handler(async ({ data }) => {
    const apiKey = env["GEMINI_API_KEY"];

    if (!apiKey) {
      throw new Error(
        "Gemini API key is missing. Configure GEMINI_API_KEY on the server.",
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are BriefReady, a professional project documentation assistant.

Create a polished, client-ready project brief using the information below.

PROJECT INFORMATION:
${JSON.stringify(data, null, 2)}

IMPORTANT RULES:

1. Preserve the original client request accurately.
2. Include only explicitly confirmed requirements as confirmed deliverables.
3. Do not repeat the same requirements in multiple sections.
4. Explain functional requirements without inventing implementation details.
5. Include clarification answers only when the client has provided a non-empty answer.
6. A question marked resolved without an answer is NOT a confirmed decision.
7. Keep unanswered decisions marked "To be confirmed".
8. Never invent deadlines, budgets, technologies, hosting, responsibilities,
   platforms, integrations, or acceptance criteria.
9. Do not convert suggestions or missing information into commitments.
10. Use professional, concise language suitable for sharing with a client.
11. Preserve important details from the original request.
12. If information is unavailable, explicitly state "To be confirmed".

Use these sections in this order:

PROJECT BRIEF
Project Title

1. Project Overview
2. Project Objectives
3. Confirmed Deliverables
4. Features and Functional Requirements
5. Technical Requirements
6. Timeline and Deadline
7. Responsibilities
8. Client Clarification Responses
9. Pending Clarifications
10. Definition of Done

CONTENT GUIDANCE:

- Project Overview: Summarise the project and retain the original request.
- Project Objectives: State supported objectives only. Otherwise use
  "Specific success measures: To be confirmed."
- Confirmed Deliverables: List confirmed requirements once.
- Features and Functional Requirements: Describe their known behaviour.
  Do not repeat the deliverables list. If details are unavailable, say so.
- Technical Requirements: Never invent a technology stack.
- Timeline and Deadline: Do not interpret vague urgency as a deadline.
- Responsibilities: Keep unassigned responsibilities unconfirmed.
- Client Clarification Responses: Include actual answers, not unanswered questions.
- Pending Clarifications: Include unanswered questions with their status.
- Definition of Done: Include only agreed acceptance criteria.
- Future Considerations: Include possible future features separately and
  clearly label them as outside the current confirmed scope.

SCOPE CONTROL:
- The Confirmed Deliverables section must contain only explicitly confirmed requirements.
- The Features and Functional Requirements section must contain only confirmed initial-scope functionality.
- Never place unclear, speculative, optional, or future features under confirmed functional requirements.
- Move possible future features into a separate section titled "Future Considerations (Not in Current Scope)".
- Clearly state that future considerations are not approved deliverables and must not be treated as part of the initial scope.
- Do not silently convert a client's possibility or suggestion into a development commitment.

Return JSON matching the requested schema with one property:
"brief", containing the complete formatted project brief as plain text.

Do not include markdown code fences around the JSON.
`;

    

try {
  const generateForModel = async (model: string) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseJsonSchema: {
              type: Type.OBJECT,
              properties: {
                brief: { type: Type.STRING },
              },
              required: ["brief"],
              propertyOrdering: ["brief"],
            },
          },
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);

        const retryable =
          /503|429|500|502|504|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
            message,
          );

        if (!retryable || attempt === 2) {
          throw error;
        }

        const delay = 1500 * (attempt + 1);

        console.warn(
          `${model} unavailable. Retrying in ${delay}ms...`,
        );

        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw new Error(`${model} failed after retries.`);
  };

  const response = await (async () => {
    try {
      return await generateForModel("gemini-3.8-flash");
    } catch (primaryError) {
      const message =
        primaryError instanceof Error
          ? primaryError.message
          : String(primaryError);

      const retryable =
        /503|429|500|502|504|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
          message,
        );

      if (!retryable) {
        throw primaryError;
      }

      console.warn(
        "Primary Gemini model unavailable. Switching to backup model.",
      );

      try {
  return await generateForModel("gemini-3.7-flash");
} catch (backupError) {
  const message =
    backupError instanceof Error
      ? backupError.message
      : String(backupError);

  const retryable =
    /503|429|500|502|504|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
      message,
    );

  if (!retryable) {
    throw backupError;
  }

  console.warn("Backup model unavailable. Switching to final fallback.");

  return await generateForModel("gemini-3.5-flash-lite");
}
    }
  })();

  if (!response.text) {
    throw new Error("Gemini returned an empty brief.");
  }

  const parsed = BriefOutputSchema.parse(
    JSON.parse(response.text),
  );

  return parsed.brief;
} catch (error) {
  console.error("BriefReady project brief generation error:", error);

  throw new Error(
    "The AI project brief could not be generated. Please try again.",
  );
}

  });
