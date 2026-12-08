import {
  analyseWithGemini,
  generateProjectBriefWithGemini,
} from "./analysis.functions";

export const restaurantRequest =
  "Build a modern website for my restaurant. It should look attractive and allow customers to explore our menu and contact us. I want it completed as soon as possible.";
export const samples = [
  {
    title: "Restaurant website",
    short: "A website for my restaurant",
    text: restaurantRequest,
    kind: "restaurant",
  },
  {
    title: "E-commerce platform",
    short: "An online store with payments",
    text: "Create an e-commerce platform with payment integration.",
    kind: "shop",
  },
  {
    title: "Student management system",
    short: "A student management system",
    text: "Develop a student management system.",
    kind: "school",
  },
];
export type Requirement = { title: string; explanation: string; quote?: string; question?: string };
export type Question = {
  id: string;
  text: string;
  priority: "High" | "Medium" | "Low";
  resolved: boolean;
  answer: string;
};
export type Analysis = {
  id: string;
  title: string;
  request: string;
  date: string;
  confirmed: Requirement[];
  unclear: Requirement[];
  missing: Requirement[];
  questions: Question[];
  brief: string;
};
const sentence = (text: string, term: RegExp) =>
  text.split(/(?<=[.!?])\s+/).find((s) => term.test(s)) ?? text;
export function createAnalysis(request: string): Analysis {
  if (!request.trim()) throw new Error("Paste a project request before analysing.");
  const text = request;
  const restaurant = /restaurant/i.test(text),
    shop = /e-commerce|ecommerce|online store/i.test(text),
    school = /student management/i.test(text);
  const confirmed: Requirement[] = [];
  const add = (title: string, explanation: string, term: RegExp) => {
    if (term.test(text)) confirmed.push({ title, explanation, quote: sentence(text, term) });
  };
  add(
    restaurant ? "Restaurant website" : "Website",
    "A website is explicitly requested.",
    /website/i,
  );
  add(
    "Menu exploration",
    "Customers should be able to explore the restaurant menu.",
    /explore.{0,20}menu/i,
  );
  add("Customer contact", "Customers should be able to contact the restaurant.", /contact us/i);
  add(
    "Modern, attractive design",
    "The requested design direction is modern or attractive; references still need clarification.",
    /modern|attractive/i,
  );
  add(
    "E-commerce platform",
    "An e-commerce platform is requested.",
    /e-commerce|ecommerce|online store/i,
  );
  add(
    "Payment integration",
    "Payment integration is explicitly requested; provider and methods are not specified.",
    /payment integration/i,
  );
  add(
    "Student management system",
    "A system for student management is requested.",
    /student management/i,
  );
  if (!confirmed.length)
    confirmed.push({
      title: "Original project request",
      explanation:
        "The request is preserved below. This demo cannot reliably classify this project; review and edit the brief.",
      quote: text,
    });
  const unclear: Requirement[] = [];
  if (/modern|attractive/i.test(text))
    unclear.push({
      title: "Design preferences",
      explanation: "These terms are subjective and do not establish a specific visual direction.",
      quote: sentence(text, /modern|attractive/i),
      question: "Do you have any websites or designs you would like us to take inspiration from?",
    });
  if (/contact/i.test(text))
    unclear.push({
      title: "Contact methods",
      explanation: "The request does not specify a form, phone number, email, or location map.",
      quote: sentence(text, /contact/i),
      question: "What contact methods should be available?",
    });
  if (/as soon as possible|quickly|urgent/i.test(text))
    unclear.push({
      title: "Delivery expectations",
      explanation: "An urgency statement is not a specific, agreed deadline.",
      quote: sentence(text, /as soon as possible|quickly|urgent/i),
      question: "What is your expected launch date?",
    });
  const missing: Requirement[] = [];
  if (
    /website|e-commerce|ecommerce|online store/i.test(text) &&
    !/pages?\s*[:\d]|home page|about page/i.test(text)
  )
    missing.push({
      title: "Pages and site structure",
      explanation: "The required pages and navigation have not been specified.",
      question: "Which pages would you like included?",
    });
  if (restaurant) {
    if (!/logo|branding/i.test(text))
      missing.push({
        title: "Restaurant branding and logo",
        explanation: "Brand assets have not been provided.",
        question: "Can you provide your restaurant logo, menu, and images?",
      });
    if (!/images|photos|menu content/i.test(text))
      missing.push({
        title: "Menu content and images",
        explanation: "Menu content, photography, and the content owner need confirmation.",
      });
    if (!/online order|food order|ordering/i.test(text))
      missing.push({
        title: "Online ordering",
        explanation: "Ordering is not a confirmed requirement. Clarify whether it is in scope.",
        question: "Should the website support online food ordering?",
      });
  }
  if (shop)
    missing.push({
      title: "Product catalogue",
      explanation: "Product count, categories, inventory, and delivery options are not specified.",
      question: "What products, inventory, and delivery options should the store support?",
    });
  if (school)
    missing.push({
      title: "Users and student workflows",
      explanation: "User roles, student records, and required workflows need confirmation.",
      question: "Who will use the system, and which student workflows are required?",
    });
  if (
    !/\b\d{1,2}[/-]\d{1,2}|\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(
      text,
    )
  )
    missing.push({
      title: "Target delivery date",
      explanation: "A specific delivery date has not been confirmed.",
      question: "What is your expected launch date?",
    });
  if (!restaurant && !shop && !school)
    missing.push({
      title: "Scope and completion criteria",
      explanation: "Review scope, audience, and acceptance criteria with your client.",
      question: "What deliverables and acceptance criteria would make this project complete?",
    });
  const questionTexts = [
    ...new Set([...unclear, ...missing].flatMap((r) => (r.question ? [r.question] : []))),
  ];
  return {
    id: `analysis-${Date.now()}`,
    title: restaurant
      ? "Restaurant website"
      : shop
        ? "E-commerce platform"
        : school
          ? "Student management system"
          : "Project requirements",
    request: text,
    date: new Date().toISOString(),
    confirmed,
    unclear,
    missing,
    questions: questionTexts.map((q, i) => ({
      id: `q-${i}`,
      text: q,
      priority: i < 3 ? "High" : "Medium",
      resolved: false,
      answer: "",
    })),
    brief: "",
  };
}
export function generateBrief(a: Analysis): string {
  const list = a.confirmed.map((r) => `- ${r.title}: ${r.explanation}`).join("\n");
  const answers = a.questions
    .filter((q) => q.resolved && q.answer.trim())
    .map((q) => `- ${q.text}\n  Client response: ${q.answer}`)
    .join("\n");
  const pending = a.questions
    .filter((q) => !q.resolved || !q.answer.trim())
    .map((q) => `- ${q.text} — To be confirmed`)
    .join("\n");
  return `PROJECT BRIEF\n${a.title}\n\nProject Overview\nOriginal client request: ${a.request}\n\nProject Objectives\nDeliver the explicitly requested project. Specific success measures: To be confirmed.\n\nConfirmed Deliverables\n${list}\n\nFeatures and Functional Requirements\n${list}\n\nTechnical Requirements\nTo be confirmed. No technology or hosting assumptions have been made.\n\nTimeline and Deadline\nTo be confirmed. Urgency alone does not establish a delivery date.\n\nResponsibilities\nContent, assets, approvals, and delivery ownership: To be confirmed.\n\nClient Clarification Responses\n${answers || "To be confirmed."}\n\nPending Clarifications\n${pending || "No open questions. Review client responses and agree final scope."}\n\nDefinition of Done\nAcceptance criteria and client sign-off: To be confirmed.\n\nDemo-generated draft — review before sharing.`;
}


export async function generateBriefWithAI(a: Analysis): Promise<string> {
  const brief = await generateProjectBriefWithGemini({
    data: {
      projectTitle: a.title,
      request: a.request,
      confirmed: a.confirmed,
      unclear: a.unclear,
      missing: a.missing,
      questions: a.questions.map((q) => ({
        text: q.text,
        priority: q.priority,
        resolved: q.resolved,
        answer: q.answer,
      })),
    },
  });

  return brief;
}

export function demoAnalyses(): Analysis[] {
  return samples.map((s, i) => {
    const a = createAnalysis(s.text);
    return {
      ...a,
      id: `demo-${i}`,
      date: `2026-12-0${5 - i}T10:00:00Z`,
      brief: i === 1 ? generateBrief(a) : "",
    };
  });
}

export async function analyseRequest(request: string): Promise<Analysis> {
  if (!request.trim()) {
    throw new Error("Paste a project request before analysing.");
  }

  const result = await analyseWithGemini({
    data: { request },
  });

  const allQuestions = [
    ...result.unclear
      .filter((item) => item.question.trim())
      .map((item) => ({
        text: item.question,
        priority: "High" as const,
      })),
    ...result.missing
      .filter((item) => item.question.trim())
      .map((item) => ({
        text: item.question,
        priority: "Medium" as const,
      })),
  ];

  const uniqueQuestions = [
    ...new Map(
      allQuestions.map((q) => [q.text.trim().toLowerCase(), q]),
    ).values(),
  ];

  return {
    id: `analysis-${Date.now()}`,
    title: result.projectTitle,
    request,
    date: new Date().toISOString(),
    confirmed: result.confirmed,
    unclear: result.unclear,
    missing: result.missing,
    questions: uniqueQuestions.map((q, index) => ({
      id: `q-${index}`,
      text: q.text,
      priority: q.priority,
      resolved: false,
      answer: "",
    })),
    brief: "",
  };
}


export function pageHead(title: string) {
  const description =
    "Clarify requirements. Build with confidence. Turn client requests into evidence-backed analyses and editable project briefs.";
  return {
    meta: [
      { title: `${title} · BriefReady` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · BriefReady` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
