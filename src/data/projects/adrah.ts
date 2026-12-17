import type { Project } from '@/types/content';

/**
 * Adrah — the V2 platform Final Level hands off to.
 *
 * Built as Hidden Truths, renamed and launched at adrah.app on 16 December
 * 2026. The repository folder and package keep the old name on purpose, so
 * "hidden-truths" there is this project. Unrelated to ADRAH Farms.
 *
 * The site is public and sign-up is invite-only, so a visitor can open the
 * front door and no further; the two videos show the inside. The source stays
 * private, hence `sourceNote` rather than `publicationNote`. Everyone in the
 * videos is invented.
 *
 * Written from the repository (`docs/security.md`, the migrations, the test
 * suites) rather than from `docs/vision.md`, which is a wish list. Everything
 * listed here is built.
 */
export const adrah: Project = {
  id: 'adrah',
  displayName: 'Adrah',
  executable: 'Adrah.exe',
  icon: 'adrah',
  version: '2.0.0',
  status: 'stable',
  category: 'full-stack',
  // The one project here a visitor can open live, so it earns the shortlist.
  featured: true,
  desktopShortcut: true,

  tagline:
    'A private app for couples and friends to plan dates and keep memories, where the database decides who sees what.',

  overview:
    'Adrah started as the second half of Final Level, under the name Hidden Truths, and became its own product, live at adrah.app. A space is a couple or a group of friends, and one account can belong to several. Inside a space you plan dates and outings, generate ideas grounded in real places, vote on them, find a day that suits everyone, split the cost, capture photos and video while the date is running, and keep the result as a memory on a shared timeline. Around 37,000 lines of TypeScript across 273 files and 35 screens, 5,000 lines of SQL across 32 migrations, and 417 unit tests plus twelve SQL suites that run against the real access policies.',

  problem:
    'Everything the app holds is private by nature: photographs of two people’s life, letters meant to be read years later, and where each of them lives. The realistic threat is not a determined attacker. It is a forwarded join link, a shared laptop, and an AI bill nobody was watching. An interface that hides a button does nothing about any of them.',

  solution:
    'Authorisation lives in Postgres. Every table carries row-level security that scopes to the reader’s current space and fails closed. An account with no membership sees nothing, not an error. Writes that cross a boundary, such as claiming a join link or removing a member, go through security-definer functions that are the only thing permitted to do them. Storage is a private bucket whose folder layout is the authorisation, served through signed URLs that expire in an hour. The AI route accepts only the app’s own choices with capped fields, behind a per-account daily limit claimed in the same statement that counts it. Sign-in is a magic link, with no passwords to reset, phish or leak.',

  role: 'Sole designer and developer: product, data model, row-level security policies, the security review, AI prompt design, interface and tests.',

  technologies: [
    'typescript',
    'nextjs',
    'react',
    'postgresql',
    'sql',
    'authentication',
    'application-security',
    'framer-motion',
    'tailwind',
    'python',
    'testing',
    'vercel',
    'software-architecture',
    'git',
  ],

  features: [
    'Spaces for a couple or a group of friends, with one account able to belong to several and switch between them',
    'Invite-only sign-up through join links that can be revoked, are audited by which link each member came in on, and are claimed only through one database function',
    'AI date and outing ideas from Claude, grounded in real places near the space, with separate prompts for a couple and for a group, and a daily cap per account',
    'Group planning: voting on ideas, finding a day everyone can make, who is bringing what, and splitting the cost with the fewest repayments to settle up',
    'A date lifecycle from scheduled to running to finished, with photos and video uploaded straight to private storage while it happens',
    'Memories on a shared timeline, with categories, favourites, covers and reflections, and deletion that can be undone for 30 days',
    'Letters that unlock on a chosen date, with the lock enforced by the database rather than by the screen, four writing papers to choose from, and replies and reactions once opened',
    'Long-distance mode with a reunion countdown and each person’s own timezone',
    'Web push notifications, accepted only for the Apple, Google, Mozilla and Microsoft push services',
    'Profile photos with a drag-and-zoom crop, stored privately and shown only to people who share a space',
    'Seventeen guard scripts in the check command, covering contrast, SQL safety, foreign-key cycles, route auth, privacy claims, test freshness and more, alongside type checking, lint and the test suites',
  ],

  architecture:
    'The database is the security boundary and the application is a client of it. Policies scope every read to the current space; anything that changes who belongs to a space is a security-definer function with its own checks; and the service role is confined to the two files that cannot work without it, named in the security review. Pure logic (cost splitting, day polls, attendance, anniversaries, the avatar crop) lives in plain modules with unit tests, and the SQL suites run inside a transaction that rolls back. Each SQL suite is stamped with the migration it last passed against, and a check fails the build when that stamp falls behind.',

  challenges: [
    {
      challenge:
        'A space could not remove anybody. The only delete policy on memberships let a person leave; nothing let an owner eject someone. Once join links made a space forwardable, a leaked link meant permanent read access to every photograph in it.',
      solution:
        'A security-definer `remove_member()`: an owner only, never yourself, never the last owner, and the removed person is moved off the space rather than left on an empty screen. The review that found it first suggested refusing removal in couples, and that was wrong. A stranger who claims a leaked couple link fills the second seat, so the real partner cannot join and the stranger keeps everything. Removal works in both kinds, and the confirmation says plainly what it does and does not do.',
    },
    {
      challenge:
        'Public sign-up sat in front of a paid AI endpoint with no rate limit, and the sign-in form called the email provider straight from the browser, so nothing in the app could see, let alone limit, a loop sending real mail to one person’s inbox.',
      solution:
        'Sign-up became invite-only. The AI route claims one of forty daily generations per account before anything is charged, and accepts only the app’s own option values. The limit is per account rather than per IP, because the account is what is being spent and an IP limit punishes a shared house. Sending a sign-in link moved to a server action with its own limiter, which deliberately never looks at whether the address has an account: a limiter that did would answer who is a member, and membership here is a fact about two people’s relationship.',
    },
    {
      challenge:
        'The SQL test suites were the only thing checking the access policies, and they were going stale silently. One had never been run; another broke when a later migration added a trigger its fixture inserted into.',
      solution:
        'Each suite now carries a stamp naming the migration it last passed against, and a guard script fails the check when the schema moves past it. All twelve suites are now verified against the latest migration, 0032. A test nobody has run since the code changed is a belief, not a test.',
    },
    {
      challenge:
        'Development routes that sign in as any account were gated in seven places by "if production, return 404". That is correct on Vercel, and a denylist. Any way of running the app nobody anticipated, such as a self-hosted build with the environment unset, would have opened sign-in-as-anyone with no error and no log line.',
      solution:
        'One function, phrased the other way round: on only where something positively says this is a local development server, off for anything unrecognised, and no opt-in flag for someone to set while debugging and forget. A guard script fails the build if anything else reads the environment or a dev route skips the gate. Nothing was broken at the time, and it was still the fix that mattered most, because its failure would have been invisible and total.',
    },
  ],

  lessons: [
    'Row-level security moves the question "can this person see this" out of every component and into one place that cannot be forgotten. The cost is that the tests for it have to be SQL, run against the real policies.',
    'A security review should list what is solid as well as what is wrong. Listing only problems gives a false picture of where the risk actually is.',
    'The honest privacy claim is the one the system can keep. The app says "private to the two of you", not "end-to-end encrypted", because the server can read it.',
    'An AI feature is an open-ended cost and an open-ended input. Constraining what goes into the prompt mattered more than anything the prompt said.',
  ],

  buildLog: {
    done: [
      'Supabase foundation, magic-link authentication and the handoff from Final Level',
      'Couples, onboarding, memories with media, letters with a database-enforced unlock, the timeline and long-distance mode',
      'Spaces for groups of friends, join links, member removal and the account boundary',
      'AI date ideas, the date lifecycle, group plans with votes, day polls, bring lists and cost splitting',
      'Web push, profile photos, and a security pass: invite-only sign-up, storage limits enforced by the bucket, security headers',
      'Twelve SQL suites against the real policies, 417 unit tests, and seventeen guard scripts in one check command',
      'Launch at adrah.app under the new name, with sign-in email from its own domain, a launch film and a walkthrough',
    ],
    next: [
      'Decide whether any member, or only an owner, may change a space’s settings, the one open item in the security review',
      'Move the remaining service-role usage behind database functions where it can be done without losing behaviour',
    ],
    updated: '2026-12-16',
  },

  screenshots: [],
  links: {},
  demo: {
    kind: 'live',
    url: 'https://adrah.app',
    // It refuses to be framed by anyone, which is right for what it holds.
    embeddable: false,
    note: 'Sign-up is invite-only for now, so the live site shows the front door. The two videos below show what is behind it.',
  },
  videos: [
    {
      src: '/projects/adrah/walkthrough.mp4',
      poster: '/projects/adrah/walkthrough-poster.jpg',
      width: 1920,
      height: 1080,
      title: 'Walkthrough, 1:31',
      caption:
        'What the app does and why: sealed letters the database will not hand over early, the timeline, group plans, and how it was tested. Captions are on screen; the people are invented.',
    },
    {
      src: '/projects/adrah/launch.mp4',
      poster: '/projects/adrah/launch-poster.jpg',
      width: 1920,
      height: 1080,
      title: 'Launch film, 0:41',
      caption:
        'The short version, made for the launch: a message lost in a chat, then written down, sealed and opened on the day chosen for it.',
    },
  ],
  dateStarted: '2026-08',

  sourceNote:
    'The app is live, but its repository is private. I am happy to walk through the data model, the row-level security policies and the security review in an interview.',
};
