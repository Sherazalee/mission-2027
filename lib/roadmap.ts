export const MISSION = {
  name: "Mission 2027",
  startDate: "2026-12-20",
  endDate: "2027-06-30",
  targetRole: "Junior FDE / AI Solutions Engineer",
  targetIncome: "$1,500–$3,000/month",
  dailyMinutes: 180,
};

export const DAILY_ROUTINE = [
  { name: "Learning", minutes: 45 },
  { name: "Practical implementation", minutes: 90 },
  { name: "Debugging", minutes: 30 },
  { name: "Documentation", minutes: 15 },
];

export const MISSION_RULES = [
  "One phase at a time.",
  "Learn through existing business projects.",
  "Understand what AI builds.",
  "Document everything on GitHub.",
  "Review progress every Sunday.",
  "Continue earning through SEO.",
];

export const PHASES = [
  {
    id: 1,
    title: "Master n8n",
    startDate: "2026-12-20",
    endDate: "2027-01-17",
    color: "#3B82F6",
    skills: [
      "Nodes and triggers",
      "JSON and expressions",
      "APIs and webhooks",
      "OAuth and authentication",
      "Workflow debugging",
    ],
    project: "Automated SEO monitoring",
    days: [
      "Set up n8n and assess existing skills",

      // Week 1
      "Understand workflow architecture",
      "Learn manual and scheduled triggers",
      "Understand nodes and data flow",
      "Practice JSON objects and arrays",
      "Learn expressions and variables",
      "Build a basic automated workflow",
      "Weekly review and workflow documentation",

      // Week 2
      "Understand REST APIs",
      "Practice HTTP GET requests",
      "Practice HTTP POST requests",
      "Learn webhook triggers",
      "Understand API authentication",
      "Build an API-based workflow",
      "Weekly review and debugging practice",

      // Week 3
      "Understand OAuth 2.0",
      "Configure Google API credentials",
      "Connect Google Search Console",
      "Extract SEO performance data",
      "Process and filter SEO data",
      "Send automated performance reports",
      "Weekly review and documentation",

      // Week 4
      "Implement conditional logic",
      "Understand error handling",
      "Build workflow error notifications",
      "Combine SEO monitoring workflows",
      "Test the complete monitoring system",
      "Document and publish the project",
      "Final assessment and Phase 1 review",
    ],
  },
  {
    id: 2,
    title: "Programming",
    startDate: "2027-01-18",
    endDate: "2027-02-14",
    color: "#A855F7",
    skills: [
      "Python",
      "Basic JavaScript",
      "REST APIs",
      "SQL and PostgreSQL",
      "Git and GitHub",
    ],
    project: "Custom SEO data extraction system",
    days: [
      // Week 1
      "Set up Python development environment",
      "Learn variables and data types",
      "Practice conditions and loops",
      "Learn functions and modules",
      "Practice lists and dictionaries",
      "Build a Python data processing script",
      "Weekly Python assessment",

      // Week 2
      "Learn JavaScript fundamentals",
      "Practice arrays and objects",
      "Learn functions and asynchronous code",
      "Understand error handling",
      "Practice JSON data processing",
      "Build a JavaScript API client",
      "Weekly programming review",

      // Week 3
      "Understand REST API architecture",
      "Call APIs using Python",
      "Handle responses and pagination",
      "Learn SQL SELECT and filtering",
      "Practice INSERT and UPDATE",
      "Connect Python to PostgreSQL",
      "Weekly API and database review",

      // Week 4
      "Practice Git version control",
      "Learn branches and commits",
      "Build SEO data extraction script",
      "Store extracted data in PostgreSQL",
      "Test and debug the extraction system",
      "Publish project documentation on GitHub",
      "Final assessment and Phase 2 review",
    ],
  },
  {
    id: 3,
    title: "Agentic AI",
    startDate: "2027-02-15",
    endDate: "2027-03-14",
    color: "#F97316",
    skills: [
      "LLM APIs",
      "AI agents",
      "Tool calling",
      "Agent memory",
      "Multi-agent systems",
      "LangGraph",
    ],
    project: "AI-powered SEO and lead generation agent",
    days: [
      // Week 1
      "Understand LLM architecture and APIs",
      "Learn prompt engineering",
      "Generate structured AI responses",
      "Understand tokens and context windows",
      "Practice LLM API integration",
      "Build a basic AI assistant",
      "Weekly AI fundamentals review",

      // Week 2
      "Understand agent architecture",
      "Learn tool and function calling",
      "Connect agents to external APIs",
      "Implement structured tool responses",
      "Understand agent memory",
      "Build a tool-enabled AI agent",
      "Weekly agent development review",

      // Week 3
      "Understand agent orchestration",
      "Learn LangGraph fundamentals",
      "Build graph nodes and transitions",
      "Implement agent state management",
      "Explore multi-agent coordination",
      "Build a controlled multi-agent workflow",
      "Weekly LangGraph review",

      // Week 4
      "Design SEO agent architecture",
      "Implement SEO analysis tools",
      "Implement lead research functionality",
      "Add validation and human approval",
      "Test and evaluate agent outputs",
      "Document the complete agent project",
      "Final assessment and Phase 3 review",
    ],
  },
  {
    id: 4,
    title: "RAG Engineering",
    startDate: "2027-03-15",
    endDate: "2027-04-11",
    color: "#EAB308",
    skills: [
      "RAG architecture",
      "Embeddings",
      "Vector databases",
      "Knowledge bases",
      "AI response evaluation",
    ],
    project: "GenForce intelligent AI chatbot",
    days: [
      // Week 1
      "Understand retrieval-augmented generation",
      "Learn document ingestion",
      "Understand text chunking strategies",
      "Learn vector embeddings",
      "Practice semantic similarity search",
      "Build a basic document retrieval system",
      "Weekly RAG fundamentals review",

      // Week 2
      "Understand vector databases",
      "Configure a vector storage system",
      "Import document embeddings",
      "Implement similarity search",
      "Practice metadata filtering",
      "Build a searchable knowledge base",
      "Weekly retrieval evaluation",

      // Week 3
      "Prepare approved GenForce knowledge content",
      "Design chatbot conversation architecture",
      "Implement document retrieval",
      "Connect retrieval to the LLM",
      "Add source-grounded responses",
      "Test Dutch and English conversations",
      "Weekly chatbot evaluation",

      // Week 4
      "Implement lead qualification flow",
      "Add consent-based contact capture",
      "Implement unknown-answer handling",
      "Evaluate response quality",
      "Test security and privacy safeguards",
      "Document the chatbot project",
      "Final assessment and Phase 4 review",
    ],
  },
  {
    id: 5,
    title: "Production Engineering",
    startDate: "2027-04-12",
    endDate: "2027-05-09",
    color: "#EF4444",
    skills: [
      "FastAPI",
      "Docker",
      "Linux",
      "Cloud deployment",
      "Security",
      "Testing and monitoring",
    ],
    project: "Deploy a complete AI application",
    days: [
      // Week 1
      "Learn FastAPI architecture",
      "Build API endpoints",
      "Implement request validation",
      "Connect the API to a database",
      "Implement authentication",
      "Build an AI backend service",
      "Weekly backend review",

      // Week 2
      "Learn Linux command-line fundamentals",
      "Understand Docker containers",
      "Create a Dockerfile",
      "Learn environment variables",
      "Configure container networking",
      "Containerize the AI application",
      "Weekly Docker and Linux review",

      // Week 3
      "Understand cloud infrastructure",
      "Prepare application deployment",
      "Configure production environment variables",
      "Deploy the backend",
      "Implement application logging",
      "Configure health checks",
      "Weekly deployment review",

      // Week 4
      "Learn application security fundamentals",
      "Implement API authorization",
      "Write automated tests",
      "Test application failure scenarios",
      "Implement production monitoring",
      "Document deployment architecture",
      "Final assessment and Phase 5 review",
    ],
  },
  {
    id: 6,
    title: "FDE Engineering",
    startDate: "2027-05-10",
    endDate: "2027-06-06",
    color: "#22C55E",
    skills: [
      "System design",
      "Business requirements",
      "AI architecture",
      "Scalability",
      "Cost optimisation",
      "Business ROI",
    ],
    project: "End-to-end business AI solution",
    days: [
      // Week 1
      "Understand the responsibilities of an FDE",
      "Practice business requirement gathering",
      "Define client problems and constraints",
      "Create a solution requirements document",
      "Learn system design fundamentals",
      "Design an end-to-end solution",
      "Weekly architecture review",

      // Week 2
      "Design scalable AI architecture",
      "Understand queues and background jobs",
      "Evaluate database and storage options",
      "Plan authentication and authorization",
      "Implement service integrations",
      "Build the initial solution prototype",
      "Weekly implementation review",

      // Week 3
      "Calculate AI usage costs",
      "Optimize tokens and API usage",
      "Evaluate scalability bottlenecks",
      "Define business success metrics",
      "Develop ROI measurement framework",
      "Improve the solution using evaluation results",
      "Weekly cost and reliability review",

      // Week 4
      "Complete the business AI solution",
      "Run end-to-end integration tests",
      "Validate business requirements",
      "Prepare client-facing documentation",
      "Record a solution demonstration",
      "Publish architecture and case study",
      "Final assessment and Phase 6 review",
    ],
  },
  {
    id: 7,
    title: "Job Preparation",
    startDate: "2027-06-07",
    endDate: "2027-06-30",
    color: "#D97706",
    skills: [
      "GitHub portfolio",
      "Professional case studies",
      "CV and LinkedIn",
      "Upwork profile",
      "Technical interviews",
      "International job applications",
    ],
    project: "Professional FDE portfolio",
    days: [
      // Week 1
      "Audit GitHub repositories",
      "Improve project READMEs",
      "Prepare SEO automation case study",
      "Prepare AI agent case study",
      "Prepare RAG chatbot case study",
      "Build portfolio presentation",
      "Weekly portfolio review",

      // Week 2
      "Write an engineering-focused CV",
      "Optimize LinkedIn profile",
      "Optimize Upwork profile",
      "Research FDE and AI engineering roles",
      "Practice Python interview questions",
      "Practice API and database interviews",
      "Weekly career readiness review",

      // Week 3
      "Practice AI architecture interviews",
      "Practice system design interviews",
      "Conduct a mock technical interview",
      "Practice business solution demonstrations",
      "Prepare personalized job applications",
      "Apply for relevant international roles",
      "Weekly application and interview review",

      // Final three days
      "Complete final portfolio improvements",
      "Review applications and interview readiness",
      "Final Mission 2027 skills assessment",
    ],
  },
];

export function getRoadmapTasks() {
  return PHASES.flatMap((phase) =>
    phase.days.map((title, index) => {
      const date = new Date(
        `${phase.startDate}T00:00:00Z`
      );

      date.setUTCDate(date.getUTCDate() + index);

      return {
        task_key: `phase-${phase.id}-day-${index + 1}`,
        phase: phase.id,
        title,
        due_date: date.toISOString().split("T")[0],
        description: "",
        status: "pending",
      };
    })
  );
}

export function getRoadmapProjects() {
  return PHASES.map((phase) => ({
    phase: phase.id,
    title: phase.project,
    description: `Practical project for ${phase.title}`,
    status: "pending",
  }));
}

export function getCurrentPhase(date: string) {
  return PHASES.find(
    (phase) =>
      date >= phase.startDate &&
      date <= phase.endDate
  );
}

export const TOTAL_DAYS = PHASES.reduce(
  (total, phase) => total + phase.days.length,
  0
);