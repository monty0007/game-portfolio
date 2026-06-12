// ── Portfolio content — Manish Yadav ──

export const PROFILE = {
  name: "MANISH YADAV",
  tagline: "GenAI Engineer",
  subtitle: "Drive around to explore my world",
};

export const ABOUT = {
  heading: "Hi, I'm Manish Yadav",
  body: "GenAI Engineer and Full Stack Developer crafting production-ready AI systems with engineering precision and real-world impact. I build LLM-powered AI agents, Power Platform automations, and React applications.",
  stats: [
    { value: "16+", label: "Projects Built" },
    { value: "2×", label: "Hackathon Winner" },
    { value: "20+", label: "Automation Flows" },
  ],
};

export type Project = {
  id: string;
  title: string;
  description: string;
  tech: string[];
  url: string;
  color: string;
};

// ── GenAI / web projects ──
export const GENAI_PROJECTS: Project[] = [
  {
    id: "oryn",
    title: "Oryn",
    description:
      "A prompt board that helps users craft precise, structured prompts to generate accurate AI images — no more guessing what to type.",
    tech: ["AI", "Prompt Engineering", "Image Generation", "React"],
    url: "https://oryn.maoverse.xyz/",
    color: "#FF6B35",
  },
  {
    id: "reeltrace",
    title: "ReelTrace",
    description:
      "Drop any Instagram reel link and ReelTrace pinpoints the exact filming location on a map — or generates a ready-to-use travel itinerary based on the spots featured in the reel.",
    tech: ["AI", "React", "Location Detection", "Travel"],
    url: "https://itinerary-planner-liard.vercel.app/plan",
    color: "#F06292",
  },
  {
    id: "yojana",
    title: "Yojana AI",
    description:
      "Simply describe yourself and Yojana AI surfaces all government schemes you are eligible for — eliminating the need to manually browse through hundreds of scheme listings across portals.",
    tech: ["AI", "React", "Government Schemes", "NLP"],
    url: "",
    color: "#6A1B9A",
  },
  {
    id: "azurecalc",
    title: "Azure Pricing Calculator",
    description:
      "A smarter alternative to the official Azure pricing page — configure BOQs manually in a cleaner interface, or let AI generate them automatically. Supports saving quotes and side-by-side VM comparisons.",
    tech: ["React", "Azure", "AI", "BOQ"],
    url: "http://calcai.maoverse.xyz/",
    color: "#0078D4",
  },
  {
    id: "mspulse",
    title: "MSPulse",
    description:
      "A personal dashboard that auto-fetches and surfaces the latest Microsoft product and security updates on a clean, scheduled feed — no more digging through Microsoft's site.",
    tech: ["React", "Automation", "Microsoft", "Dashboard"],
    url: "https://microsoftupdates.co.in/",
    color: "#00A1FF",
  },
  {
    id: "triviarena",
    title: "Trivia Arena",
    description:
      "An interactive quiz platform where users can create and play quizzes, featuring authentication and a joyful, user-focused UI/UX.",
    tech: ["React", "Firebase", "MongoDB", "TailwindCSS"],
    url: "https://triviarena.maoverse.xyz/",
    color: "#43A047",
  },
];

// ── Power Platform projects ──
export const POWER_PROJECTS: Project[] = [
  {
    id: "powerquote",
    title: "Power Quote",
    description:
      "A live Power Apps solution for managing quotations and purchase orders, with automated Word and PDF generation.",
    tech: ["Power Apps", "Power Automate", "SharePoint", "Word Templates"],
    url: "",
    color: "#FF4B4B",
  },
  {
    id: "reportix",
    title: "Reportix",
    description:
      "An intelligent document system built on the Microsoft Power Platform that automates the otherwise manual, time-consuming process of generating reports inside enterprise workflows.",
    tech: ["Power Platform", "Power Automate", "Dataverse", "Word/PDF"],
    url: "",
    color: "#1565C0",
  },
  {
    id: "inspectiq",
    title: "InspectIQ",
    description:
      "Digitized a critical inspection report that was previously near-impossible to standardize, with automation that proactively tracks and flags machines approaching their expiry dates.",
    tech: ["Power Apps", "Power Automate", "Digitization"],
    url: "",
    color: "#37474F",
  },
  {
    id: "bizforge",
    title: "BizForge",
    description:
      "An end-to-end business operations suite for SMBs — quotation creation, approvals, accounts payable, payment processing and Tally push integration, with RBAC, admin dashboards and financial graphs.",
    tech: ["React", "Power Platform", "Entra", "Postgres"],
    url: "",
    color: "#2E7D32",
  },
  {
    id: "flows",
    title: "Automation Flow Gallery",
    description:
      "20+ production Power Automate flows — from vendor onboarding and GDAP invitations to AI Builder email replies and Dataverse report generation.",
    tech: ["Power Automate", "Graph API", "AI Builder", "Copilot Studio"],
    url: "",
    color: "#742774",
  },
];

// flow highlights shown inside the Automation Flow Gallery panel
export const FLOW_HIGHLIGHTS = [
  "Vendor Onboarding Automation — end-to-end auditable pipeline",
  "Reportix — Dataverse to Word/PDF report generator",
  "AI Builder Email Auto-Reply — AI-assisted inbox zero",
  "GDAP Invitation Automation via Microsoft Graph",
  "Shared Mailbox → Planner + SharePoint + Teams ticket intake",
  "Partner Center Customer Sync (OAuth2 + API)",
  "Excel Company Enrichment — CIN & revenue lookups",
  "Copilot Agent — conversational SharePoint file counts",
];

export type Achievement = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  icon: string;
  color: string;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "midnight",
    title: "Midnight Summit Hackathon — 1st Place",
    issuer: "Midnight Foundation (In-Person)",
    date: "2025",
    icon: "🏆",
    color: "#FFD600",
  },
  {
    id: "microsoft",
    title: "Microsoft Hackathon & Ideathon — 1st Place",
    issuer: "Microsoft",
    date: "2025",
    icon: "🥇",
    color: "#00A1FF",
  },
];

export type BlogPost = {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  category: string;
  color: string;
};

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "llms",
    title: "The Secret Life of LLMs",
    date: "Oct 12, 2024",
    excerpt:
      "Exploring how hidden states in transformers resemble 90s cartoon logic — attention mechanisms as directors of a vast neural stage.",
    category: "AI Research",
    color: "#FF4B4B",
  },
  {
    id: "blogging",
    title: "Action Bastion Guide to Blogging",
    date: "Jan 20, 2025",
    excerpt:
      "Learn how to use images, code, and notes in rich custom blog entries — framed in a premium neubrutalist aesthetic.",
    category: "Documentation",
    color: "#FFD600",
  },
];

export const SKILLS = [
  "Power Platform",
  "Backend",
  "Prompt Engineering",
  "Automation",
  "Frontend",
  "GenAI",
];

export const CONTACT = {
  email: "monty.my1234@gmail.com",
  github: "https://github.com/monty0007",
  linkedin: "https://www.linkedin.com/in/manish-yadav-8a5667202/",
};

// ── Theme (Kenney low-poly city) ──
export const THEME = {
  ground: "#85c452",
  groundAccent: "#e7d2a1",
  road: "#5c5650",
  fog: "#cfe9e3",
  sky: "#a3dcf5",
  text: "#41342e",
  accent: "#ff7438",
};
