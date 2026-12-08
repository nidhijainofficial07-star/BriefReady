# BriefReady
### Clarify requirements. Build with confidence.

**BriefReady** is an AI-powered requirement analysis and project briefing platform that helps developers, freelancers, and teams turn unclear project ideas into structured, actionable project briefs.

It analyses client requirements, identifies confirmed, unclear, and missing information, suggests relevant clarification questions, and generates an organized project brief based on the available information.

Instead of starting development with assumptions, BriefReady helps users understand what needs to be built before they begin.

---

## 🚀 Live Demo

- **Live Website:** https://brief-ready-azure.vercel.app/
- **GitHub Repository:** https://github.com/nidhijainofficial07-star/BriefReady
- **Project Documentation (Round 2 PDF):** https://drive.google.com/file/d/1rC2jOdo9SWJ-m4lmuOml9Zim0VlNIYy-/view?usp=sharing

### Getting Started with the Demo

You can explore BriefReady in either of these ways:

- **Create an Account:** Register using your name, email address, and password. Once registered, you can log in and access your personal workspace.
- **Guest Mode:** Prefer to explore without creating an account? Simply select Guest Mode to access the application and experience its features.

---

## 🎯 Problem Statement

Project requirements are often incomplete, vague, or open to interpretation. Developers may receive requests without clear functionality, technical expectations, timelines, or defined deliverables.

This can lead to:

- Misunderstood client expectations
- Missing or ambiguous requirements
- Repeated clarification cycles
- Scope creep during development
- Unnecessary rework and project delays

BriefReady addresses this problem by providing an AI-assisted process to analyse requirements, identify information gaps, and generate a structured project brief before development begins.

---

## 💡 What BriefReady Does

BriefReady transforms an unstructured project request into a clearer and more organized development plan.

Its core process includes:

1. Submit a project description or client requirement.
2. Analyse the requirement using AI.
3. Classify information as Confirmed, Unclear, or Missing.
4. Review suggested clarification questions.
5. Record client responses.
6. Update the analysis based on the additional information.
7. Generate a structured project brief.
8. Save and revisit previous analyses and briefs.

---

## ✨ Key Features

### 1. AI-Powered Requirement Analysis
Uses the Gemini API to analyse submitted project descriptions and understand the information provided by the user.

### 2. Requirement Classification
Organizes extracted requirements into three categories:

- **Confirmed:** Requirements that are clearly specified.
- **Unclear:** Requirements that need further explanation.
- **Missing:** Important information that has not been provided.

### 3. Suggested Clarification Questions
Identifies information gaps and generates relevant questions to help users clarify project expectations before development.

### 4. Interactive Clarification Process
Allows users to record client responses and use the additional information to refine their understanding of the project.

### 5. AI-Generated Project Brief
Generates an organized project brief containing sections such as:

- Project overview
- Objectives
- Confirmed deliverables
- Functional requirements
- Technical requirements
- Timeline
- Responsibilities
- Client clarification responses
- Pending clarifications
- Definition of Done

Information that has not been confirmed can be marked as **To be confirmed**, rather than being treated as an established requirement.

### 6. Analysis History
Saves previous analyses so users can revisit their project requirements and generated briefs.

### 7. Dashboard
Provides an overview of saved work, including analysis statistics and recent activity.

### 8. Local User Accounts and Guest Mode
Supports guest access, local registration, login, logout, and account-specific saved workspace data.

### 9. Profile and Settings
Provides a dedicated area for managing the user's local profile and application preferences.

---

## 🔄 Application Workflow

```text
        Project Requirements
                 |
                 v
        Submit Description
                 |
                 v
         AI Requirement Analysis
                 |
                 v
       Classify Requirements
                 |
        +--------+--------+
        |        |        |
        v        v        v
    Confirmed  Unclear  Missing
        |        |        |
        |        v        |
        |  Suggested      |
        |  Questions      |
        |        |        |
        |        v        |
        |  Client Answers |
        |        |        |
        +--------+--------+
                 |
                 v
        Updated Analysis
                 |
                 v
        Generate Project Brief
                 |
                 v
          Save & Revisit
```

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend UI development |
| TypeScript | Type safety and maintainable code |
| Tailwind CSS v4 | Styling and responsive UI |
| TanStack Start | Full-stack application framework |
| TanStack Router | File-based routing |
| Vite | Development and build tooling |
| Nitro | Server runtime and deployment support |
| Gemini API | AI-powered requirement analysis and brief generation |
| `@google/genai` | Gemini API integration |
| Zod | Data validation and schema handling |
| localStorage | Browser-side persistence |
| Vercel | Application deployment |

---

## 🏗️ Architecture Overview

BriefReady follows a frontend-and-server architecture.

**Frontend**
- Built with React and TypeScript.
- Uses TanStack Router for navigation.
- Uses Tailwind CSS for the interface.
- Handles user interactions, analysis results, dashboards, and saved workspace views.

**AI Integration**
- Gemini API is used for requirement analysis and project brief generation.
- The `@google/genai` package handles communication with Gemini.
- AI-related processing is performed through server-side application logic.
- Zod is used for structured validation.

**Data Persistence**
- Browser localStorage stores local user profiles, session information, analyses, and briefs.
- Saved data is available in the browser where it was created.

**Deployment**
- Deployed on Vercel.
- The Gemini API key is configured through deployment environment variables.

---

## 💻 Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git
- A Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/nidhijainofficial07-star/BriefReady.git
```

### 2. Navigate to the Project

```bash
cd BriefReady
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root and add your Gemini API key.

```env
GEMINI_API_KEY=your_gemini_api_key
```

Use the exact environment variable name expected by the server-side Gemini integration. Never commit your actual API key or expose it in frontend code.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access BriefReady.

---

## 🔐 Privacy and Data Handling

BriefReady currently follows a local-first, database-free approach.

- User profiles and saved workspace data are stored in browser localStorage.
- Passwords are processed using PBKDF2 with salted hashing rather than being stored as plaintext.
- Gemini API credentials are configured on the server side.
- No Supabase, Firebase, MongoDB, or other remote application database is currently used.
- Local accounts are convenience profiles, not production-grade server-side authentication.
- Local data does not automatically synchronize across browsers or devices.

Users should avoid entering sensitive personal or confidential client information into AI prompts.

---

## 📌 Current Limitations

BriefReady is an implemented project with a working AI analysis and brief-generation workflow. However, some capabilities remain outside the current implementation:

- No remote database or cloud synchronization.
- No cross-device account synchronization.
- No production-grade server-side authentication.
- No demonstrated large-scale load testing.
- AI-generated classifications and suggestions should be reviewed by users before being treated as final requirements.

These limitations provide opportunities for future development.

---

## 🔮 Future Scope

Potential improvements include:

- Cloud database integration and secure account management.
- Cross-device synchronization.
- Exporting project briefs as PDF or DOCX.
- Version history for project requirements and generated briefs.
- Collaborative project workspaces.
- Improved requirement traceability.
- More advanced AI-assisted validation.
- Integration with project management and development tools.

---

## 👩‍💻 Project Information

| Detail | Information |
|---|---|
| Project Name | BriefReady |
| Tagline | Clarify requirements. Build with confidence. |
| Participant | Nidhi Rakesh Jain |
| Team Name | NAIVA |
| Participation | Individual |
| Project Type | AI-Powered Web Application |
| Deployment | Vercel |

### Individual Contribution

BriefReady was developed as an individual project. The work involved:

- Identifying the problem and designing the solution.
- Planning the application workflow and user experience.
- Developing the frontend using React and TypeScript.
- Implementing AI-powered requirement analysis using Gemini.
- Building requirement classification and clarification workflows.
- Implementing structured project brief generation.
- Developing local persistence, user access, and dashboard functionality.
- Testing the application workflow and deploying the project.

---

**BriefReady — Understand first. Build better.**
