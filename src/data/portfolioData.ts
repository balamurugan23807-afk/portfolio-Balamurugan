export const PROFILE = {
  name: 'Balamurugan S',
  handle: 'BALAMURUGAN.S',
  collegeBadge: "B.E. CSE '28 • JAI SHRIRAM ENGINEERING COLLEGE",
  cgpa: 9.22,
  headline: 'Engineering Software Systems, AI Workflows & Practical Tools.',
  subtext:
    'B.E. CSE student building practical software solutions, SQL query optimizers, Python applications, and n8n AI workflow automations.',
  email: 'balamurugan23807@gmail.com',
  githubUrl: 'https://github.com/balamurugan23807-afk',
  githubApiUrl: 'https://api.github.com/users/balamurugan23807-afk/repos',
  linkedinUrl: 'https://www.linkedin.com/in/balamurugan-s-b42549351',
  resumeUrl: '/resume.pdf',
} as const;

export type RoleZone = 'emerald' | 'cobalt' | 'amber' | 'violet';

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  moduleTag: string;
  summary: string;
  stack: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'r2c',
    company: 'R2C Academy',
    role: 'Python Development Intern',
    period: 'INTERNSHIP • 01',
    moduleTag: 'Desktop + SQL Systems',
    summary:
      'Built Python desktop applications using Tkinter tightly integrated with relational SQL databases for structured storage and CRUD workflows.',
    stack: ['Python', 'Tkinter', 'SQL', 'VS Code'],
  },
  {
    id: 'zeboto',
    company: 'Zeboto Technologies',
    role: 'Machine Learning Intern',
    period: 'INTERNSHIP • 02',
    moduleTag: 'Python ML Modules',
    summary:
      'Developed Python-based machine learning modules and collaborated across practical software engineering tasks, data handling, and testing.',
    stack: ['Python', 'SQL', 'Git', 'GitHub'],
  },
  {
    id: 'neelavath',
    company: 'Neelavath Software Solutions',
    role: 'AI & Machine Learning App Development Intern',
    period: 'INTERNSHIP • 03',
    moduleTag: 'House Rental App • User Module',
    summary:
      'Built the House Rental Application User Module using AI-assisted workflows, systematic debugging, and iterative software refinement.',
    stack: ['AI Prompting', 'Workflow Automation', 'Python', 'Debugging'],
  },
];

export interface ProjectItem {
  id: string;
  title: string;
  badge: string;
  roleZone: RoleZone;
  summary: string;
  problemSolved: string;
  previewNote?: string;
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'querymind',
    title: 'QueryMind',
    badge: 'PROJECT EXPO NOVA-2K26 • SQL OPTIMIZER',
    roleZone: 'emerald',
    summary:
      'MySQL query cost optimizer and FinOps guardrail that inspects EXPLAIN plans, catches unindexed table scans, and surfaces composite index gains.',
    problemSolved:
      'Prevents full-table SQL scans and excessive compute latency from shipping unreviewed.',
    stack: ['SQL', 'MySQL EXPLAIN', 'Python', 'Workflow Automation'],
    repoUrl: 'https://github.com/balamurugan23807-afk/querymind-ci',
  },
  {
    id: 'study-planner',
    title: 'AI Study Planner Agent',
    badge: 'N8N WORKFLOW AUTOMATION',
    roleZone: 'cobalt',
    summary:
      'Automated n8n orchestration pipeline converting natural-language study goals into structured action items and calendar-ready scheduling blocks.',
    problemSolved:
      'Eliminates manual goal breakdown and calendar blocking for multi-subject study plans.',
    stack: ['n8n', 'AI Prompting', 'Workflow Automation', 'API Integration'],
    repoUrl: 'https://github.com/balamurugan23807-afk/study-planner-agent',
  },
  {
    id: 'careeros',
    title: 'Career Path Generator',
    badge: 'PYTHON & FLASK ENGINE',
    roleZone: 'cobalt',
    summary:
      'Web application that generates personalized career roadmaps from user goals and interests, backed by a Python and Flask recommendation engine.',
    problemSolved:
      'Turns broad student career interests into clear, sequenced learning milestones.',
    previewNote: 'FLASK API → ROADMAP RECOMMENDATION ENGINE',
    stack: ['Python', 'Flask', 'SQL', 'API Integration'],
    repoUrl: 'https://github.com/balamurugan23807-afk/career-roadmap-backend',
    liveUrl: 'https://shimmering-lily-07a5fb.netlify.app/',
  },
  {
    id: 'sign-language',
    title: 'Sign Language Translator',
    badge: 'REAL-TIME COMPUTER VISION',
    roleZone: 'violet',
    summary:
      'Real-time sign language recognition application built with Python and computer vision using MediaPipe and CVZone hand-gesture tracking.',
    problemSolved:
      'Bridges everyday hand-sign communication gaps using accessible webcam vision.',
    previewNote: '21-POINT HAND LANDMARK TRACKING • REAL-TIME',
    stack: ['Python', 'MediaPipe', 'CVZone', 'VS Code'],
    repoUrl: PROFILE.githubUrl,
  },
  {
    id: 'smart-farming',
    title: 'Smart Farming IoT System',
    badge: 'EMBEDDED TELEMETRY PIPELINE',
    roleZone: 'amber',
    summary:
      'IoT environmental monitoring node combining ESP32, DHT11, and soil moisture sensors with automated Blynk dashboards and Telegram alerts.',
    problemSolved:
      'Automates continuous field moisture monitoring and instant threshold notifications.',
    previewNote: 'ESP32 TELEMETRY → BLYNK + TELEGRAM ALERTS',
    stack: ['ESP32', 'DHT11', 'Soil Moisture', 'Blynk', 'Telegram'],
    repoUrl: PROFILE.githubUrl,
  },
];

export type SkillCategory = 'All' | 'Languages' | 'AI & Automation' | 'Domains' | 'Tools';

export interface SkillItem {
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  roleZone: RoleZone;
  detail: string;
}

export const SKILLS: SkillItem[] = [
  { name: 'Java', category: 'Languages', roleZone: 'emerald', detail: 'OOP & Core Fundamentals' },
  { name: 'Python', category: 'Languages', roleZone: 'emerald', detail: 'ML, Automation & Apps' },
  { name: 'SQL', category: 'Languages', roleZone: 'emerald', detail: 'Queries, Joins & EXPLAIN' },
  { name: 'n8n', category: 'AI & Automation', roleZone: 'cobalt', detail: 'Workflow Orchestration' },
  { name: 'AI Prompting', category: 'AI & Automation', roleZone: 'cobalt', detail: 'Structured Task Design' },
  { name: 'Workflow Automation', category: 'AI & Automation', roleZone: 'cobalt', detail: 'Calendar & Alert Flows' },
  { name: 'API Integration', category: 'AI & Automation', roleZone: 'cobalt', detail: 'REST & Webhook Pipelines' },
  { name: 'Computer Vision (MediaPipe, CVZone)', category: 'Domains', roleZone: 'violet', detail: 'Hand & Gesture Tracking' },
  { name: 'IoT (ESP32, DHT11, Blynk, Telegram)', category: 'Domains', roleZone: 'amber', detail: 'Sensor Telemetry & Alerts' },
  { name: 'Flask', category: 'Domains', roleZone: 'violet', detail: 'Python Web Backend' },
  { name: 'Tkinter', category: 'Domains', roleZone: 'violet', detail: 'Desktop GUI + SQL' },
  { name: 'Git', category: 'Tools', roleZone: 'amber', detail: 'Version Control' },
  { name: 'GitHub', category: 'Tools', roleZone: 'amber', detail: 'Repos & Collaboration' },
  { name: 'VS Code', category: 'Tools', roleZone: 'amber', detail: 'Debugging & Extensions' },
  { name: 'Power BI', category: 'Tools', roleZone: 'amber', detail: 'Analytics Dashboards' },
];

export interface LeadershipItem {
  id: string;
  title: string;
  organization: string;
  code: string;
  summary: string;
}

export const LEADERSHIP: LeadershipItem[] = [
  {
    id: 'vscode-masterclass',
    title: 'VS Code Masterclass Coordinator',
    organization: 'Tech Trends Club, Dept. of CSE',
    code: 'WORKSHOP • 01',
    summary:
      'Guided junior students on VS Code setup, extension tooling, Git/GitHub workflows, and hands-on debugging practices.',
  },
  {
    id: 'linkedin-makeover',
    title: 'LinkedIn Makeover Coordinator',
    organization: 'Career & Technical Positioning',
    code: 'COHORT • 02',
    summary:
      'Led peer profile restructuring, technical headline optimization, and clear engineering project framing for recruiters.',
  },
  {
    id: 'cybersecurity-workshop',
    title: '3-Day Cybersecurity Workshop Facilitator',
    organization: 'Cyber Fortress • Hands-On Lab',
    code: 'FACILITATOR • 03',
    summary:
      'Conducted hands-on workshop sessions covering security fundamentals, threat awareness, and practical defensive workflows.',
  },
];
