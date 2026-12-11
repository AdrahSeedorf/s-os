import type { Project } from '@/types/content';

/**
 * ADRAH Farms — the largest project here by a wide margin, including S-OS.
 *
 * Written from the repository rather than from its README: the README's own
 * status line still says Milestone 4 when the code has modules, routes and
 * tests for every milestone through 16 and most of 17. Where the two
 * disagreed, the code won.
 *
 * Figures exclude `src/generated` — the Prisma client is 158,000 lines of
 * machine-written code and counting it would roughly treble the total while
 * saying nothing about the work.
 */
export const adrahFarms: Project = {
  id: 'adrah-farms',
  displayName: 'ADRAH Farms',
  executable: 'AdrahFarms.exe',
  icon: 'adrah-farms',
  version: '0.9.5',
  status: 'beta',
  category: 'full-stack',
  featured: true,
  desktopShortcut: true,

  tagline:
    'The operating system for a commercial layer poultry farm in Ghana — flocks, feed, health, costing, sales and the public website — built on an append-only ledger so every figure can be reproduced from first principles.',

  overview:
    'ADRAH Farms runs a working poultry business end to end: sites and houses, flock placement and the population ledger, the daily record, rearing and weight sampling, feed and inventory, health programmes and withdrawal periods, flock costing, egg production, biosecurity, procurement, workforce, alerts, sales and dispatch, period reporting, and a public website derived from the farm’s own data. Roughly 82,000 lines of hand-written TypeScript across 408 files and 97 screens, a 59-model schema, and about 1,580 tests over the domain core.',

  problem:
    'Farm software usually stores the current bird count in a column that someone can edit. Within months that number disagrees with its own mortality history and its own sales records, and at that point nobody can say which is true — every report built on top of it is suspect. The same applies to stock on hand, and to money held as a floating-point number of cedis.',

  solution:
    'Nothing that matters is stored as a mutable figure. Population and stock are the signed sum of an append-only event ledger, so the current number is always reproducible, and a correction is a new adjustment event carrying a reason code and an author rather than an edit to history. Money is whole pesewas throughout. Quantities carry their unit and refuse to cross dimensions. Authorisation is one server-side gate. All four rules are enforced by tests rather than by intention, which is the only version of an architectural rule that survives eighty commits of new features.',

  role: 'Sole designer and developer — data model, architecture, security model, implementation and testing.',

  technologies: [
    'typescript',
    'nextjs',
    'react',
    'prisma',
    'postgresql',
    'sql',
    'authentication',
    'tailwind',
    'event-sourcing',
    'testing',
    'software-architecture',
    'git',
  ],

  features: [
    'Append-only population and stock ledgers — placements, mortality, culls, transfers, sales and stock takes, with every current figure derived rather than stored',
    'Two sign-in paths: email and password for office staff, phone and six-digit PIN with throttling for farm workers on a phone in a poultry house',
    'Role-based access control behind a single server-side gate that throws rather than returning false, with site scoping applied inside queries rather than filtering results afterwards',
    'Health programmes with vaccination scheduling and withdrawal periods, where an unrecorded withdrawal is treated as unknown rather than as none',
    'Sales from order to dispatch to payment, with a withdrawal gate on confirmation so a treated bird cannot be sold inside its withdrawal period',
    'Flock costing down to cost per point-of-lay pullet, with exact apportioning across flocks',
    'An alert engine with fifteen live rules and per-stage mortality thresholds, derived from the ledger rather than entered',
    'A public website generated from the farm’s own data, with an enquiry inbox and an unanswered-enquiry alert',
    'Navigation modelled as permission-scoped groups whose headings come from the species profile, tested for reachability rather than trusted to a component',
    'Period reports exportable as two CSVs — one row per figure, each naming where it came from',
    'A demo farm that builds a flock’s entire eighteen-month history on a scratch database, and refuses to run anywhere real data already exists',
    'A break-glass password reset for the one account with nobody above it, deliberately unable to create a user or grant a role',
    'A performance budget for the public pages measured as gzipped first-load bytes, enforced as a failing command rather than written down as a promise',
    'A restore check that proves the backup restores into something usable, rather than assuming it does',
    'Security headers on every response, and every signed-in section protected at the edge as well as on the page, with a test that keeps the protected list complete',
    'Eight Playwright browser suites that assert real figures rather than that a page rendered, run in CI against a throwaway Postgres on every push',
  ],

  architecture:
    'The domain core is deliberately unnamed: nothing in it says Flock, Chicken, House or Egg. The hierarchy is Organisation, Site, ProductionUnit, AnimalGroup, and a species profile supplies the words the interface shows, while a production-type profile decides which record types apply. Breed curves, healthy mortality rates and vaccination ages are configuration set on veterinary advice, never constants in code: the metrics module computes, it does not prescribe. One service is the only writer to the population ledger, and the ledger writers must prove who owns the row before touching it — which is what makes the derived-not-stored rule enforceable rather than aspirational.',

  challenges: [
    {
      challenge:
        'A permission audit found two screens showing more than their role was documented to see. The worse one was a role the schema could not honour at all: `customer` promised a buyer "their own orders, nothing internal", but nothing linked a user to a customer, and order queries scoped by site alone. An owner who ticked that box to give a wholesale buyer a login would have handed them every competing buyer’s business name, contact and phone number.',
      solution:
        'The role was withdrawn from the grantable set rather than shipped, with the condition for its return written down in the code: it comes back when the link exists and the query requires it. A role that cannot keep its promise is worse than a role that does not exist. The second finding — a stock screen printing weighted cost and value to the storekeeper — was gated the same way every other cost figure already was.',
    },
    {
      challenge:
        'The withdrawal gate had a null that meant two opposite things. A clearing date of null meant both "no restriction" and "a restriction nobody recorded an end date for", and the gate read it as the first — so a flock treated with a product whose withdrawal box was left blank passed straight into saleable stock.',
      solution:
        'One function now answers the whole question, returning whether the sale is blocked, the date it clears if there is one, and the reason — so an unstated withdrawal is blocking with no clearing date rather than absent. The error type carries a nullable date on purpose, because the dangerous case is the one that never lifts on its own.',
    },
    {
      challenge:
        'With no birds yet, every screen was empty, and an empty dashboard is indistinguishable from a broken one.',
      solution:
        'A seeder that invents a flock’s entire history — placed, reared, brought into lay, sold from, paid for — while refusing to invent a breed’s standard, so every "vs standard" column still reads a dash until the breeder’s own table is pasted in. It found a defect in its first run that no unit test would ever have caught: the reorder alerts were firing on produce, telling the farm to order its own eggs from a supplier that is the birds. The arithmetic was right on every screen and the sentence was absurd.',
    },
    {
      challenge:
        'The navigation was a horizontally scrolling strip written when there were six destinations and never revisited at twenty-six. On a 1000-pixel window eleven of them sat past the right edge with no scrollbar to suggest they existed — including every money and admin screen. The farm’s owner concluded a feature had not been built when it had been finished months earlier.',
      solution:
        'Navigation became a tested data structure rather than markup: permission-scoped groups whose headings come from the species profile, resolving each permission once per render instead of once per link. A test asserts every destination a role holds is reachable, which is the property that had quietly stopped being true. Hiding a link is still only a courtesy — every screen re-checks its own permission.',
    },
    {
      challenge:
        'Auth.js requires JWT sessions when using a credentials provider. A signed token cannot be deleted server-side the way a session row can, so a deactivated user would keep working until their token expired.',
      solution:
        'The JWT callback re-reads the user from the database on every request and returns null the moment they are deactivated. That restores immediate revocation and keeps roles current without forcing a re-login, at the cost of a query per request — the right trade for a system where dismissing someone has to take effect now.',
    },
    {
      challenge:
        'The edge protection looked finished and was not. The proxy named four paths, two of which did not exist, so twenty-four of the twenty-six signed-in sections relied on their own page check alone. Separately, accounts carried a "must change password" flag that the UI promised and nothing ever checked.',
      solution:
        'The proxy now covers every signed-in section, and a test derives the list from the routes on disk so a new section cannot be left out. The password flag is enforced in every guard helper, which sends a flagged account to a change screen before anything else, and a source-reading test fails if anything but the change screen itself calls the one helper that skips the check.',
    },
    {
      challenge:
        'Splitting a cost across flocks by naive division loses money on every split, and the losses accumulate quietly until a report is wrong by an amount nobody can trace.',
      solution:
        'Allocation functions distribute an amount so that the parts always sum exactly to the original, with the remainder assigned deterministically. Money is integer pesewas everywhere, and there is no path in the codebase where a monetary value is a float.',
    },
  ],

  lessons: [
    'A flag that nothing reads is a promise, not a feature. Two of the hardening fixes were exactly that — a forced password change no screen enforced, and a pruning job that was named but never built.',
    'Deriving a figure instead of storing it costs a little performance and buys the ability to answer "why is this number what it is" forever. Eighty commits later, that decision has not needed revisiting once.',
    'A null that means two opposite things is not a modelling shortcut, it is a bug waiting for the branch that reads it the wrong way. Both meanings have to be representable before either is safe.',
    'Software can be arithmetically correct and still say something absurd, and no unit test will tell you. Loading a realistic farm found in one afternoon what a year of green test runs had not.',
    'A feature nobody can find has not been delivered. The owner was right to think it was missing.',
    'Writing the core without domain nouns felt like over-engineering until the second species was discussed, and then it was the reason that conversation was short.',
    'A rule enforced by a test is an architectural decision; a rule written in a README is a preference — and the README will drift first.',
  ],

  buildLog: {
    done: [
      'Milestones 0 to 4 — schema and domain core, authentication and RBAC, organisation and sites, flocks and the population ledger, the daily record',
      'Milestones 5 to 9 — rearing and weight sampling, feed and inventory, health programmes and withdrawal periods, flock costing, egg production',
      'Milestones 10 to 13 — biosecurity, procurement, workforce with attendance and incidents, and the owner command centre with a fifteen-rule alert engine',
      'Milestones 14 to 16 — the public website and enquiry inbox, sales from order to dispatch to payment, and period reporting with CSV export',
      'Milestone 17 so far — performance budget check, restore drill, grouped navigation, break-glass password recovery, a permission audit that withdrew one role and closed one cost leak, security headers and edge protection for every signed-in section, an enforced forced-password-change, and expiry of old sign-in attempts',
      'Browser suites made portable — one database guard, a setup script that creates an account per role — and run in CI on every push',
      'A demo farm that builds eighteen months of plausible history on a scratch database, for walking the software before the first chick arrives',
      'About 1,580 tests over the domain core: the ledger, money, units, metrics, RBAC, scoping, navigation and audit',
    ],
    next: [
      'Finish Milestone 17 — the accessibility pass, and sending unhandled errors somewhere a person will see them',
      'Choose hosting, which unblocks SMS alerts and photo storage for the public site',
      'Milestone 18 — launch, ahead of the first flock',
    ],
    updated: '2026-12-11',
  },

  /**
   * Captured against the demo farm — an invented flock on a scratch database,
   * never the real one. The buyer names, phone numbers and figures are all
   * generated, which is why these can be published at all.
   */
  screenshots: [
    {
      src: '/projects/adrah-farms/flock-ledger.png',
      alt: 'Flock FLK-2026-01 at 61 weeks: 971 birds alive of 1,000 placed, labelled as the sum of every event on the ledger, with 2.9% cumulative loss broken into 13 died and 16 culled, and a form below for recording the next event.',
      caption:
        '971 birds alive is not a stored number. It is the signed sum of every placement, death, cull, sale and transfer ever recorded, which is why it cannot disagree with the flock’s own history.',
      width: 1470,
      height: 801,
    },
    {
      src: '/projects/adrah-farms/flocks.png',
      alt: 'The flocks list showing one active flock, FLK-2026-01, marked Laying in House A at Main Farm, with birds alive, age in weeks and day, number placed and cumulative loss.',
      caption: 'Every flock on the farm, with the figures that decide whether it is doing well.',
      width: 1470,
      height: 746,
    },
    {
      src: '/projects/adrah-farms/orders.png',
      alt: 'The sales orders screen: 274 confirmed orders totalling GHS 379,424, listed by order number, buyer, contact, wanted date and value.',
      caption:
        'Sales from order through dispatch to payment. Confirmation is where the withdrawal gate runs, so a treated bird cannot be sold inside its withdrawal period.',
      width: 1470,
      height: 805,
    },
    {
      src: '/projects/adrah-farms/money-in.png',
      alt: 'The money-in screen showing GHS 313,897 received across 228 payments, a who-owes-what list giving each buyer’s agreed total, amount received and outstanding balance, and a form for recording a payment.',
      caption:
        'What each buyer agreed, what they have paid, and what is outstanding — every figure in whole pesewas, never a floating-point cedi.',
      width: 1470,
      height: 797,
    },
    {
      src: '/projects/adrah-farms/costs.png',
      alt: 'The costs screen listing monthly wage entries allocated to one flock, above a note explaining that feed and treatments are charged to a flock as they leave the store and do not belong on this screen.',
      caption:
        'Labour is the cost most often left out, and the one that makes a reared pullet look cheaper than it was. The screen says so rather than assuming the reader knows.',
      width: 1470,
      height: 778,
    },
    {
      src: '/projects/adrah-farms/people.png',
      alt: 'The people screen showing two accounts: an owner who signs in with email and password and sees costs and margins, and a worker who signs in with phone and PIN and records what happens on the farm.',
      caption:
        'Two sign-in paths for two situations — a password at a desk, a phone number and a six-digit PIN on a shared handset in a poultry house.',
      width: 1470,
      height: 740,
    },
  ],
  links: {
    github: 'https://github.com/AdrahSeedorf/farm',
  },
  dateStarted: '2026-08',
};
