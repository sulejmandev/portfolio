type Skill = { id: string; label: string; name: string; technologies: string; explanation: string }
export const skills: Skill[] = [
  {
    id: 'architecture',
    label: 'Architecture',
    name: 'System Architecture',
    technologies: 'Microservices, Multi-Tenancy, API Gateway',
    explanation:
      'I define which service owns each part of a request and where a seller’s permissions are checked.',
  },
  {
    id: 'identity',
    label: 'Identity',
    name: 'Identity & Access Management',
    technologies: 'OAuth, SSO, JWT, RBAC',
    explanation:
      'I separate account verification from application permissions so several apps can share sign-in.',
  },
  {
    id: 'applications',
    label: 'Applications',
    name: 'Application Engineering',
    technologies: 'TypeScript, React, Next.js, TanStack',
    explanation:
      'I build tools that let a calisthenics coach plan a training week and adjust individual exercises in each round.',
  },
  {
    id: 'apis',
    label: 'APIs',
    name: 'API & Service Development',
    technologies: 'Node.js, NestJS, Python, C++, Golang',
    explanation:
      'I build services that handle operations like opening a session or checking access to a shared account.',
  },
  {
    id: 'data',
    label: 'Data',
    name: 'Data Engineering & Storage',
    technologies: 'PostgreSQL, MongoDB, Redis, MinIO',
    explanation:
      'I model connected records so a delivery, a returned bottle and a payment stay traceable.',
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    name: 'Infrastructure & Deployment',
    technologies: 'Docker, Linux, Coolify, CI/CD',
    explanation:
      'I run containerized services, verify their health endpoints and check connections between them.',
  },
  {
    id: 'reliability',
    label: 'Reliability',
    name: 'Performance & Reliability',
    technologies: 'Caching, Logging, Error Handling, Optimization',
    explanation:
      'I trace failures through the logs and batch database writes when several records can be saved together.',
  },
  {
    id: 'automation',
    label: 'Automation',
    name: 'AI Integration & Automation',
    technologies: 'AI APIs, Automated Workflows, AI Agents',
    explanation:
      'I connect assistants to focused tasks, from routing a question to looking up the right information.',
  },
]
