import type { Skill } from '@/types/content';

/**
 * The skills registry, which doubles as the controlled vocabulary for project
 * technologies. A project may only claim a technology that exists here, and a
 * test enforces it — so the Skills application and the project pages can never
 * disagree about what Seedorf works with.
 *
 * Levels are claims a reviewer could test in an interview. Overstating one is
 * worse than omitting it: an inflated "Experienced" collapses in the first
 * technical question, whereas an honest "Learning" alongside a shipped project
 * reads as self-aware.
 *
 * Levels were reviewed against the repositories in August 2026: every claim
 * above Learning has a project behind it that an interviewer can open.
 */
export const skills: readonly Skill[] = [
  // --- Languages ---------------------------------------------------------
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'languages',
    level: 'proficient',
    note: 'The language underneath the TypeScript; rarely written directly.',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'languages',
    level: 'proficient',
    note: 'Strict-mode TypeScript across four codebases, including S-OS under noUncheckedIndexedAccess and exactOptionalPropertyTypes.',
  },
  {
    id: 'python',
    name: 'Python',
    category: 'languages',
    level: 'working-knowledge',
    note: 'Analysis, dataset ingestion and map rendering scripts for the EV Network Toolkit.',
  },
  {
    id: 'java',
    name: 'Java',
    category: 'languages',
    level: 'working-knowledge',
    note: 'Object-oriented programming and data structures coursework.',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'languages',
    level: 'working-knowledge',
    note: 'Relational schema design, mostly expressed through Prisma rather than written by hand.',
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'languages',
    level: 'proficient',
    note: 'Semantic markup as the basis of accessible interfaces.',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'languages',
    level: 'proficient',
    note: 'Custom-property design systems, layout, and responsive behaviour.',
  },

  {
    id: 'cpp',
    name: 'C++',
    category: 'languages',
    level: 'working-knowledge',
    note: 'Modern C++17 across two projects: a routing engine and a game-search engine.',
  },

  // --- Frontend ----------------------------------------------------------
  {
    id: 'react',
    name: 'React',
    category: 'frontend',
    level: 'proficient',
    note: 'Four App Router applications, including a window manager whose state updates at frame rate.',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'frontend',
    level: 'proficient',
    note: 'Four applications using server components, route handlers, static generation and generated metadata.',
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'frontend',
    level: 'working-knowledge',
  },
  {
    id: 'zustand',
    name: 'Zustand',
    category: 'frontend',
    level: 'working-knowledge',
    note: 'The S-OS window manager: selector subscriptions so a drag re-renders one window rather than every consumer.',
  },
  {
    id: 'accessibility',
    name: 'Web Accessibility',
    category: 'frontend',
    level: 'working-knowledge',
    note: 'Labelled dialogs with managed focus, keyboard move and resize, high-contrast and reduced-motion modes, and contrast enforced as a test over the palette rather than a one-off audit.',
  },

  {
    id: 'framer-motion',
    name: 'Framer Motion',
    category: 'frontend',
    level: 'working-knowledge',
    note: 'The letter-opening animation and draggable photo viewer in Adrah, with reduced-motion preferences respected.',
  },

  // --- Backend -----------------------------------------------------------
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'backend',
    level: 'working-knowledge',
  },
  {
    id: 'rest-apis',
    name: 'REST APIs',
    category: 'backend',
    level: 'working-knowledge',
    note: 'Payment webhooks in 734: signature verification against the raw body, amounts confirmed against the provider rather than the payload, and idempotent credit.',
  },

  {
    id: 'prisma',
    name: 'Prisma',
    category: 'backend',
    level: 'working-knowledge',
    note: 'Schema design, migrations and typed queries on ADRAH Farms and 734, including raw SQL inside transactions for advisory locking.',
  },
  {
    id: 'authentication',
    name: 'Authentication & Authorisation',
    category: 'backend',
    level: 'working-knowledge',
    note: 'Auth.js sessions, Argon2id hashing, a single server-side permission gate, and a middleware access gate covering static media.',
  },

  // --- Databases ---------------------------------------------------------
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'databases',
    level: 'working-knowledge',
    note: 'Transaction-scoped advisory locks to prevent overselling in 734, chosen over session locks because a pooler in transaction mode would leak them.',
  },

  // --- Cloud -------------------------------------------------------------
  {
    id: 'cloud-computing',
    name: 'AWS',
    category: 'cloud',
    level: 'learning',
    note: 'Studying the core services. No project here runs on it yet, and the level says so.',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'cloud',
    level: 'working-knowledge',
  },

  // --- Security ----------------------------------------------------------
  {
    id: 'ethical-hacking',
    name: 'Ethical Hacking',
    category: 'security',
    level: 'learning',
    note: 'Coursework in offensive techniques and responsible disclosure.',
  },
  {
    id: 'application-security',
    name: 'Application Security',
    category: 'security',
    level: 'learning',
    note: 'Secure defaults and secret handling, webhook signature verification, lookups written so a wrong email cannot be told from a wrong reference, log redaction by key and by shape, and endpoints that fail closed when their secret is unset.',
  },

  // --- Tools -------------------------------------------------------------
  {
    id: 'git',
    name: 'Git',
    category: 'tools',
    level: 'proficient',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'tools',
    level: 'proficient',
  },
  {
    id: 'vitest',
    name: 'Vitest',
    category: 'tools',
    level: 'proficient',
    note: '416 tests in S-OS, around 1,580 on ADRAH Farms and 405 on 734, covering pure logic, stores and rendered applications.',
  },

  {
    id: 'cmake',
    name: 'CMake',
    category: 'tools',
    level: 'working-knowledge',
    note: 'Multi-target C++ builds with sanitiser and warnings-as-errors options.',
  },
  {
    id: 'maven',
    name: 'Maven',
    category: 'tools',
    level: 'working-knowledge',
    note: 'Build, test and packaging for the Java library system.',
  },
  {
    id: 'ci-cd',
    name: 'CI Pipelines',
    category: 'tools',
    level: 'working-knowledge',
    note: 'GitHub Actions matrices across compilers, operating systems and JDK versions.',
  },
  {
    id: 'junit',
    name: 'JUnit',
    category: 'tools',
    level: 'working-knowledge',
    note: 'Regression suites driving a console application end to end.',
  },
  {
    id: 'catch2',
    name: 'Catch2',
    category: 'tools',
    level: 'working-knowledge',
    note: 'Unit and dataset tests for the C++ routing engine.',
  },

  // --- Practices ---------------------------------------------------------
  {
    id: 'project-management',
    name: 'Project Management',
    category: 'practices',
    level: 'working-knowledge',
    note: 'Scoping, milestone planning and delivery on university team projects.',
  },
  {
    id: 'software-architecture',
    name: 'Software Architecture',
    category: 'practices',
    level: 'proficient',
    note: 'Layered design with lint-enforced boundaries, an append-only event ledger, and a domain core written without its own domain nouns.',
  },
  {
    id: 'algorithms',
    name: 'Algorithms & Search',
    category: 'practices',
    level: 'working-knowledge',
    note: 'Dijkstra over composite state, alpha-beta with a transposition table, and MCTS.',
  },
  {
    id: 'event-sourcing',
    name: 'Event Sourcing',
    category: 'practices',
    level: 'working-knowledge',
    note: 'Append-only population, stock and price ledgers across a 59-model schema, with every current figure derived.',
  },
  {
    id: 'discrete-event-simulation',
    name: 'Discrete-Event Simulation',
    category: 'practices',
    level: 'working-knowledge',
    note: 'A queueing simulator whose measured waits corrected a static model by 1,500x, run over two unrelated domains.',
  },
  {
    id: 'legacy-code',
    name: 'Working with Legacy Code',
    category: 'practices',
    level: 'working-knowledge',
    note: 'Reproducing a defect and pinning it with a test before changing a line.',
  },
  {
    id: 'testing',
    name: 'Automated Testing',
    category: 'practices',
    level: 'proficient',
    note: 'Unit, integration and regression suites in Vitest, JUnit and Catch2.',
  },
];
