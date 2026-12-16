import type { Certification, Education, Experience, Profile } from '@/types/content';

/**
 * The profile.
 *
 * The rule this file follows is the one the whole content model follows:
 * a field is either true or absent. Nothing is stubbed to keep a component
 * happy, because a component that renders an empty string looks broken while
 * one that renders nothing looks finished.
 */
export const profile: Profile = {
  name: 'Seedorf Obeng-Mireku',
  displayName: 'Seedorf',
  title: 'Software Engineer',
  location: 'Sydney, NSW, Australia',
  availability: 'seeking-internship',
  workRights: 'Open to remote, relocation and visa-sponsored roles.',

  summary:
    'Computer Science student at Western Sydney University building interactive software, with a particular interest in how applications are secured and governed. Currently seeking software engineering internships and graduate roles.',

  bio: [
    'I am a Ghanaian software developer based in Sydney, finishing a Bachelor of Computer Science at Western Sydney University.',
    'What I enjoy most is interactive software — interfaces with real state, real behaviour and real edge cases, rather than pages that only display information. S-OS, the operating system you are currently using, is the clearest example: a window manager, a virtual filesystem and a command interpreter, built to hold the rest of my work.',
    'Alongside building software I am drawn to securing it, and to the legal and compliance questions that sit around it — privacy, licensing and the rules that decide what a system is allowed to do with data.',
  ],

  focus: [
    'Interactive frontend engineering with genuine state complexity',
    'Full-stack web applications',
    'Application security and secure defaults',
    'The governance and compliance side of software',
  ],

  /**
   * The story in order.
   *
   * Every entry below is sourced from something checkable — a certificate
   * date, a repository's first commit, a handover. The one thing missing is
   * the opening: leaving Ghana, arriving here, and why computer science. That
   * is the part only Seedorf can write, and inventing it would be the exact
   * failure this portfolio is arranged to avoid. Add it as a first entry with
   * the date it happened.
   *
   * Images are optional on purpose. Nothing here has one yet and the section
   * still reads correctly; each will slot in without any other change.
   */
  journey: [
    {
      id: 'diploma-start',
      date: '2023-02',
      endDate: '2024-09',
      title: 'Diploma in ICT, Western Sydney University International College',
      detail:
        'The route into the degree. Eighteen months of fundamentals, ending with the award in September 2024.',
    },
    {
      id: 'degree-start',
      date: '2024-02',
      title: 'Began the Bachelor of Computer Science',
      detail:
        'Started the degree while the diploma was still running, concentrating in systems programming.',
    },
    {
      id: 'first-java',
      date: '2024-06',
      title: 'A first-year Java assignment, submitted and forgotten',
      detail:
        'A console library system. It was marked, and that was meant to be the end of it — two years later it became the project that taught me the most.',
    },
    {
      id: 'hotel-734',
      date: '2026-01',
      title: '734 — designing before building',
      detail:
        'A hotel platform for a Ghanaian client, started as a clickable prototype on sample data so the flows could be approved before a line of database code existed.',
    },
    {
      id: 'capstone',
      date: '2026-06',
      title: 'Capstone delivered to its sponsor',
      detail:
        'A team of four, a real client, and agile from requirements gathering through to handover. I led the team and owned the supervisor module.',
    },
    {
      id: 'build-year',
      date: '2026-08',
      title: 'Four projects at once',
      detail:
        'ADRAH Farms, the EV Network Toolkit, Adrah and S-OS all began within weeks of each other — a production system for a working farm, a research engine, a private app secured in the database, and the portfolio you are reading this in.',
    },
    {
      id: 'adrah-launch',
      date: '2026-12',
      title: 'Adrah went live',
      detail:
        'The private app for couples and friends, first called Hidden Truths, launched at adrah.app under its new name. Invite-only for now.',
    },
    {
      id: 'graduation',
      date: '2027-01',
      title: 'Graduation, expected',
      detail: 'Bachelor of Science in Computer Science, Western Sydney University.',
    },
  ],

  email: 'seedorfobengmireku7@gmail.com',
  github: 'https://github.com/AdrahSeedorf',
  linkedin: 'https://www.linkedin.com/in/seedorf-obeng-mireku-b55379286',
  // Paste the full profile URLs in to turn these on. Absent means absent:
  // the Contact application renders nothing at all for a missing one rather
  // than a dead icon.
  // x: 'https://x.com/<handle>',
  // instagram: 'https://www.instagram.com/<handle>',

  avatar: {
    src: '/brand/avatar.jpg',
    alt: 'Seedorf Obeng-Mireku',
    width: 400,
    height: 400,
  },
};

/**
 * Empty, on purpose.
 *
 * There is no industry experience yet, and padding this with coursework
 * dressed up as employment is the single most common way a student CV loses
 * credibility. The Experience application renders an honest empty state and
 * points at Projects, which is the stronger evidence for a student anyway.
 */
export const experience: readonly Experience[] = [];

export const education: readonly Education[] = [
  {
    id: 'wsu-bsc',
    institution: 'Western Sydney University',
    qualification: 'Bachelor of Science (Computer Science)',
    location: 'Sydney, NSW',
    startDate: '2024-02',
    endDate: '2027-01',
    expected: true,
    highlights: [
      'Coursework includes Data Structures and Algorithms, Object-Oriented Programming, Database Design and Development, Computer Networks, and Systems Analysis and Design.',
      'Concentration: Systems Programming.',
      'Capstone project: a platform that runs final-year computer science projects end to end, delivered to a sponsor by a team of four.',
    ],
  },
  {
    id: 'wsu-college-diploma',
    institution: 'Western Sydney University International College',
    qualification: 'Diploma in Information and Communications Technology',
    location: 'Sydney, NSW',
    startDate: '2023-02',
    // The date on the certificate, not an estimate. The entry previously said
    // January, which predated the award by eight months.
    endDate: '2024-09',
    expected: false,
    // No highlights recorded. An empty list renders nothing; inventing a
    // bullet to fill the space would be worse than the space.
    highlights: [],
  },
];

/**
 * Empty until there is something real to put here.
 *
 * The ICT diploma is education, not a certification, and lives above. This
 * array exists so that a certification can be added without a schema change,
 * not so that one can be implied.
 */
export const certifications: readonly Certification[] = [];
