🌌 NexaMind AI – Multi-Agent Intelligent Assistant

**One Intelligence. Multiple Possibilities.**

NexaMind AI is a modern multi-agent intelligent assistant interface designed to demonstrate how specialized AI agents can work through a unified workspace. It provides a professional dashboard where users can explore different agent roles, interact with a conversational workspace, manage conversations, and understand a multi-agent system architecture.

The project features a premium **Quantum Purple** design system with a responsive interface and organized navigation.

## ✨ Key Features

- **Multi-Agent Workspace:** A unified interface for accessing specialized assistant agents.
- **Five Specialist Agents:** Dedicated sections for research, coding, writing, mathematics, and general assistance.
- **Agent Routing Lab:** Demonstrates automatic agent routing and manual agent selection.
- **Interactive Dashboard:** Organized overview and workspace sections.
- **Conversation Management:** Search, resume, and organize conversation threads.
- **Capabilities Showcase:** Displays 10 core platform capabilities.
- **System Architecture:** Visual representation of a seven-node architecture.
- **Settings & Security:** Workspace preferences and responsible AI governance concepts.
- **Responsive Design:** Designed for desktop, tablet, and mobile screens.

## 🤖 Specialist AI Agents

| Agent | Primary Responsibility |
|---|---|
| Research Agent | Research outlines, literature synthesis, and comparative analysis |
| Coding Agent | Programming assistance, code writing, and debugging |
| Writing Agent | Writing support and content development |
| Mathematics Agent | Mathematical problem-solving and calculations |
| General Assistant | General-purpose assistance and everyday tasks |

## 🧠 Platform Modules

1. Overview Dashboard
2. AI Conversational Workspace
3. Specialist Agents Directory
4. Advanced AI Capabilities
5. Conversation Management
6. System Architecture
7. Settings & Security
8. About NexaMind AI

## 🎨 Design System – Quantum Purple

NexaMind AI uses a sophisticated dark interface with a purple and lavender visual identity.

| Design Element | Color |
|---|---|
| Midnight Background | `#090611` |
| Sidebar Background | `#120D21` |
| Primary Violet | `#8B5CF6` |
| Accent Violet | `#A855F7` |
| Lavender | `#C4B5FD` |
| Highlight | `#DDD6FE` |
| Primary Text | `#F8F5FF` |

The design focuses on readability, visual consistency, modern dashboard components, and a professional SaaS-style experience.

## 🛠️ Technologies Used

- HTML5 – Application structure
- CSS3 – Custom styling and animations
- JavaScript – Interactive functionality
- Tailwind CSS – Utility-based styling
- Lucide Icons – Interface icons
- Marked.js – Markdown rendering
- Google Fonts – Inter and JetBrains Mono typography

## 📁 Project Structure

```text
NexaMind-AI/
│
├── api/
│   └── chat.js
├── index.html
└── README.md
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project Folder

```bash
cd NexaMind-AI
```

### 3. Run the Application

The live AI chat requires the serverless endpoint in `api/chat.js`; opening `index.html` directly with `file://` or using a static-only host will not run the AI backend.

Deploy the repository to **Vercel** and add the `GEMINI_API_KEY` environment variable before testing chat. For local development, install the Vercel CLI and run `vercel dev` from the repository root after setting the same environment variable locally.

## ⚙️ Application Architecture

The interface demonstrates a multi-agent workflow through the following conceptual stages:

1. User submits a task.
2. The routing interface selects or allows the user to choose a specialist agent.
3. The selected agent represents the relevant task domain.
4. The workspace provides the conversational interface.
5. Conversation management organizes session threads.

**Implementation note:** The project now includes a Gemini-backed serverless chat endpoint and multi-agent request orchestration. Live model responses require a valid `GEMINI_API_KEY` configured in the Vercel environment. Conversation history is currently maintained in the active browser session; persistent cross-device storage and authentication are not included.

## 🔐 Security & Responsible AI

The project includes a Settings & Security section that presents workspace preferences and responsible AI governance concepts.

For a production deployment, additional implementation is required, including:

- Secure API key management
- Backend authentication
- Input validation
- Data privacy controls
- Secure session management
- Appropriate error handling

Never expose private API keys in frontend JavaScript or public repositories.

## 🔮 Future Enhancements

- OpenAI API integration
- Real multi-agent orchestration
- Backend development with Python
- Persistent conversation history
- User authentication and authorization
- Document upload and analysis
- Advanced agent collaboration
- Deployment as a production-ready AI application

## 🎯 Project Objectives

- Demonstrate a multi-agent assistant interface.
- Organize AI capabilities into specialized agent roles.
- Explore agent routing and task coordination concepts.
- Present system architecture through a visual dashboard.
- Create a modern, responsive, and professional user experience.

## 👩‍💻 Developer

**Ayesha Waheed,Esha khurram,Amna Imran**

Project: NexaMind AI – Multi-Agent Intelligent Assistant

Design Theme: Quantum Purple

## 📄 License

This project is developed for educational, demonstration, and development purposes. Add an appropriate open-source license before distributing it publicly.

---

**NexaMind AI – One Intelligence. Multiple Possibilities.**


## 🔌 Enable real AI chat on Vercel

The chat interface uses a server-side Vercel Function at `/api/chat`. The Gemini API key must never be placed in `index.html`.

1. Create a Gemini API key in Google AI Studio.
2. Open your Vercel project → **Settings** → **Environment Variables**.
3. Add `GEMINI_API_KEY` and paste the key as its value. Enable it for Production and Preview as needed.
4. Redeploy the project so the serverless function receives the new variable.
5. Open the deployed app and test a new conversation with two related follow-up messages.

The function calls Gemini 3.8 Flash from the server. If the key is missing or Gemini returns an error, the chat displays a clear configuration/service error instead of pretending a canned template is an AI answer. Conversation turns are sent to the model for context. The chat uses natural conversational instructions and additional step-by-step verification guidance for mathematics. Requests go through the server-side `/api/chat` route; the browser does not expose the secret key.
