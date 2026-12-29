export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  year: string;
}

export interface Education {
  when: string;
  title: string;
  text: string;
}

export interface Proficiency {
  name: string;
  percentage: number;
  icon: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  stack: string[];
  team: boolean;
  featured: boolean;
  links: {
    github?: string;
    demo?: string;
  };
  hasSample: boolean;
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  period: string;
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  tags: string[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

export const HERO_TAGLINE = 'Building intelligent systems that are secure by design.';

export const ABOUT_INTRO =
  'I am Balamurugan C, a final-year B.Tech engineer in Artificial Intelligence and Data Science. I bridge machine learning and cybersecurity, turning ideas into production systems.';

export const PERSONAL_INFO = {
  name: 'Balamurugan C',
  title: 'AI & Data Science Engineer',
  tagline: ABOUT_INTRO,
  mobile: '9159850002',
  email: 'tharanishbalaa@gmail.com',
  location: 'Coimbatore, Tamil Nadu',
  availability: 'Available for opportunities',
  resumeUrl: '/resume.pdf',
  githubUrl: 'https://github.com/Balamurugan0113',
  linkedinUrl: 'https://www.linkedin.com/in/balamurugan-c-5507b82a3',
};

export const SOCIAL_LINKS: SocialLink[] = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/balamurugan-c-5507b82a3', icon: 'linkedin' },
  { name: 'Discord', url: 'https://discord.com/users/649958882348630017', icon: 'discord' },
  { name: 'Instagram', url: 'https://www.instagram.com/balaa.xx', icon: 'instagram' },
  { name: 'GitHub', url: 'https://github.com/Balamurugan0113', icon: 'github' },
];

export const STATS: Stat[] = [
  { value: '20 Yrs', label: 'Age' },
  { value: '4th Year (Final Year)', label: 'B.Tech Student' },
  { value: '5+', label: 'AI Models Developed' },
  { value: '20+', label: 'Security Lab Audits' },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Agentic AI & Vibe Coding',
    skills: [
      'Autonomous Agentic Workflows',
      'LLM Tool Calling & RAG Pipelines',
      'High-Velocity Full-Stack MVPs',
    ],
  },
  {
    title: 'Ethical Hacking',
    skills: [
      'Network Penetration Testing',
      'Web Application Security Auditing',
      'API Vulnerability Assessment',
    ],
  },
  {
    title: 'Security Tools',
    skills: ['Burp Suite, Nmap, Wireshark, Metasploit'],
  },
  {
    title: 'Python & Data Science',
    skills: ['Pandas, NumPy, Scikit-Learn', 'Matplotlib, Seaborn'],
  },
  {
    title: 'Cloud & Web',
    skills: ['AWS Cloud Security, Docker, Linux', 'React and FastAPI'],
  },
];

/** Source: the Education section of client/public/resume.pdf. */
export const EDUCATION: Education[] = [
  {
    when: '2023 to 2027',
    title: 'B.Tech, Artificial Intelligence and Data Science',
    text: 'Info Institute of Engineering, Kovilpalayam, Coimbatore. Final year.',
  },
  {
    when: '2021 to 2023',
    title: 'Higher secondary (classes 11 and 12)',
    text: 'Shri Nehru Vidyalaya Matriculation Higher Secondary School, R.S. Puram, Coimbatore',
  },
];

export const CERTIFICATIONS: Certification[] = [
  {
    title: 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
    issuer: 'Oracle University',
    year: '2025',
  },
  {
    title: 'Oracle Cloud Infrastructure 2025 Certified Foundations Associate',
    issuer: 'Oracle University',
    year: '2025',
  },
  {
    title: 'Generative AI in Action',
    issuer: 'IBM SkillsBuild',
    year: '2025',
  },
  {
    title: 'Foundations of Cybersecurity',
    issuer: 'Google (via Coursera)',
    year: '2025',
  },
];

export const PROFICIENCIES: Proficiency[] = [
  { name: 'Penetration Testing', percentage: 95, icon: 'shield' },
  { name: 'Security Tools', percentage: 90, icon: 'code' },
  { name: 'Programming Languages', percentage: 88, icon: 'brain' },
  { name: 'Cryptography & Protocols', percentage: 85, icon: 'database' },
  { name: 'Cloud & Infrastructure', percentage: 82, icon: 'cloud' },
  { name: 'Compliance & Standards', percentage: 87, icon: 'container' },
];

export const PROJECTS: Project[] = [
  {
    id: 'info-campus',
    title: 'INFO Campus',
    description: 'College portal for period-wise attendance, on-duty requests and results, with separate views for students, faculty, HODs and the principal.',
    stack: ['FastAPI', 'React', 'PostgreSQL'],
    team: true,
    featured: true,
    links: {
      demo: 'https://infoattendence.vercel.app',
    },
    hasSample: true,
  },
  {
    id: 'tn-scheme-assistant',
    title: 'TN Scheme Assistant',
    description: 'Answers questions about Tamil Nadu welfare schemes in English, Tamil and Tanglish.',
    stack: ['LangGraph', 'ChromaDB', 'FastAPI', 'React'],
    team: true,
    featured: true,
    links: {},
    hasSample: true,
  },
  {
    id: 'loadx',
    title: 'LoadX',
    description: 'Runs real load tests on websites and APIs, streams the results live and blocks unsafe targets.',
    stack: ['Grafana k6', 'FastAPI', 'PostgreSQL', 'React'],
    team: false,
    featured: true,
    links: {},
    hasSample: true,
  },
  {
    id: 'real-estate-crm',
    title: 'Real Estate CRM',
    description: 'Tracks property leads, calls and follow-ups on web and Android, with each salesperson limited to their own leads.',
    stack: ['Fastify', 'TypeScript', 'PostgreSQL', 'Flutter'],
    team: false,
    featured: true,
    links: {},
    hasSample: false,
  },
  {
    id: 'intelliq',
    title: 'INTELLIQ',
    description: 'Official website of the AI & Data Science student association at INFO Institute of Engineering.',
    stack: ['React', 'Three.js', 'FastAPI', 'PostgreSQL'],
    team: true,
    featured: true,
    links: {
      demo: 'https://intelliq-tan.vercel.app',
      github: 'https://github.com/Balamurugan0113/INTELLIQ',
    },
    hasSample: false,
  },
  {
    id: 'visionai',
    title: 'VisionAI',
    description: 'Names the objects your webcam sees, live, using YOLO.',
    stack: [],
    team: false,
    featured: false,
    links: {},
    hasSample: true,
  },
  {
    id: 'ai-assistant-suite',
    title: 'AI Assistant Suite',
    description: 'Customer service, medical and research assistants built during an internship.',
    stack: [],
    team: false,
    featured: false,
    links: {
      github: 'https://github.com/Balamurugan0113/gen-ai-customer-service-bot',
    },
    hasSample: true,
  },
  {
    id: 'skt-billing',
    title: 'SKT-Billing',
    description: 'Offline GST billing for a Windows shop computer, with invoices, payments and reports.',
    stack: [],
    team: false,
    featured: false,
    links: {},
    hasSample: false,
  },
];

export const EXPERIENCES: Experience[] = [
  {
    id: 'elevance-internship',
    role: 'Data Science, AI and Python Intern',
    organization: 'Elevance Skills Technology Private Limited',
    period: '2024 to present',
  },
  {
    id: 'ats-internship',
    role: 'Python with Data Science Intern',
    organization: 'Accent Techno Soft (ATS)',
    period: '2024',
  },
];

export const BLOGS: Blog[] = [
  {
    id: 'adversarial-ml',
    title: 'Adversarial Attacks on Machine Learning Models: A Practical Guide',
    excerpt: 'Exploring real-world attack vectors on production ML systems, from gradient-based perturbations to physical-world adversarial examples, and how to defend against them.',
    category: 'AI Security',
    date: 'Dec 2024',
    readTime: '12 min',
    tags: ['Machine Learning', 'Security', 'Adversarial AI'],
  },
  {
    id: 'nids-deep-dive',
    title: 'Building a Production-Grade NIDS: Lessons from the Trenches',
    excerpt: 'Deep dive into architecting, implementing, and deploying a real-time network intrusion detection system handling 10Gbps traffic in production environments.',
    category: 'Cyber Security',
    date: 'Nov 2024',
    readTime: '15 min',
    tags: ['NIDS', 'Network Security', 'Python'],
  },
  {
    id: 'mlops-security',
    title: 'MLOps Security: Securing the Machine Learning Lifecycle',
    excerpt: 'Comprehensive guide to securing ML pipelines from data poisoning and model theft, covering supply chain security, model validation, and runtime monitoring.',
    category: 'MLOps',
    date: 'Oct 2024',
    readTime: '10 min',
    tags: ['MLOps', 'Security', 'DevOps'],
  },
  {
    id: 'llm-security',
    title: 'Security Implications of Large Language Models in Production',
    excerpt: 'Analyzing prompt injection, data leakage, and model inversion risks when deploying LLMs, with practical mitigation strategies for enterprise deployments.',
    category: 'AI Security',
    date: 'Sep 2024',
    readTime: '8 min',
    tags: ['LLM', 'AI Security', 'NLP'],
  },
  {
    id: 'iot-security',
    title: 'IoT Security Architecture: From Sensor to Cloud',
    excerpt: 'Designing secure IoT systems covering device identity, secure boot, encrypted communication, and cloud security with practical implementation patterns.',
    category: 'IoT Security',
    date: 'Aug 2024',
    readTime: '14 min',
    tags: ['IoT', 'Security', 'Architecture'],
  },
  {
    id: 'face-recognition',
    title: 'Optimizing Face Recognition for Edge Deployment',
    excerpt: 'Techniques for deploying accurate face recognition on resource-constrained devices including model quantization, pruning, and hardware acceleration.',
    category: 'Computer Vision',
    date: 'Jul 2024',
    readTime: '11 min',
    tags: ['Computer Vision', 'Edge AI', 'Optimization'],
  },
];

export const METHODOLOGY_STEPS = [
  {
    step: '01',
    title: 'Reconnaissance',
    description: 'Information gathering, target mapping, open-source intelligence (OSINT), and structural analysis of target systems.',
  },
  {
    step: '02',
    title: 'Scanning & Enumeration',
    description: 'Detailed system scanning, open port analysis, service identification, and active asset vulnerability mapping.',
  },
  {
    step: '03',
    title: 'Exploitation & Testing',
    description: 'Controlled vulnerability exploitation, privilege escalation, post-exploitation assessment, and security perimeter testing.',
  },
  {
    step: '04',
    title: 'Reporting & Remediation',
    description: 'Comprehensive documentation of findings, proof-of-concept exploits, impact ratings, and direct recovery and remediation guidance.',
  },
];

export const FAQS: FAQItem[] = [
  {
    question: 'What is a penetration test, and why does my business need one?',
    answer: 'A penetration test is a simulated real-world attack on your computer systems, networks, or applications to identify security vulnerabilities before malicious hackers can exploit them. It helps you understand your actual risk posture, comply with regulatory standards, and verify the effectiveness of your security defenses.',
  },
  {
    question: 'How long does a typical security assessment take?',
    answer: 'The duration depends on the scope and complexity of the systems being tested. A standard web application or external network assessment typically takes 1 to 2 weeks, whereas larger cloud environments or full physical/social-engineering red team exercises can span 3 to 6 weeks.',
  },
  {
    question: 'Do you perform tests in production environments?',
    answer: 'Yes, but I take extreme precautions to ensure zero service disruption. I coordinate closely with your infrastructure teams, schedule high-risk tests during off-peak hours, and utilize controlled non-destructive payloads. When possible, testing on a staging environment is recommended, but production-level testing yields the most accurate risk analysis.',
  },
  {
    question: 'What happens after the assessment is complete?',
    answer: 'I deliver a comprehensive, cryptographic-signed report detailing all findings categorized by severity (Critical, High, Medium, Low). The report includes detailed descriptions, reproducible proof-of-concepts, and step-by-step remediation advice. I also provide a post-remediation review within 60 days to verify that your patches were correctly implemented.',
  },
  {
    question: 'What AI/ML frameworks do you work with?',
    answer: 'I specialize in TensorFlow, PyTorch, HuggingFace Transformers, Scikit-learn, and ONNX Runtime for production ML deployments. I have experience with model optimization (quantization, pruning, distillation), MLOps pipelines, and deploying models at scale using Docker, Kubernetes, and serverless architectures.',
  },
  {
    question: 'How do you approach AI security?',
    answer: 'AI security is a multi-layered discipline covering adversarial robustness (evasion, poisoning, extraction attacks), supply chain security (model provenance, dependency scanning), runtime monitoring (drift detection, outlier detection), and governance (bias auditing, explainability, compliance). I apply defense-in-depth principles adapted for ML systems.',
  },
];

export const SERVICES = [
  'External Penetration Testing',
  'Internal Network Security Auditing',
  'Mobile App Reverse Engineering',
  'Cloud Configuration Auditing',
  'Secure Code Review (SAST/DAST)',
  'Social Engineering & Phishing',
  'IoT/Firmware Security Analysis',
  'Incident Response Planning',
];
