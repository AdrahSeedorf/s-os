import type { Project } from '@/types/content';

/**
 * 734 — no longer a prototype.
 *
 * This entry described a clickable design running on literals in a data file.
 * Between 15 and 18 November that became a working booking platform: Postgres,
 * an availability and pricing engine, Paystack, staff and guest authentication,
 * scheduled jobs, structured logging and backups. Twenty-six commits, and
 * every item the old entry listed under "next" is done.
 *
 * Rewritten from the repository. The README still opens "Design prototype. No
 * database, no payment gateway, no auth yet" while the rest of that same file
 * documents the webhook signature scheme — the header is simply stale, and the
 * code won again.
 */
export const hotel734: Project = {
  id: 'hotel-734',
  displayName: '734 Hotel Platform',
  executable: 'Hotel734.exe',
  icon: 'hotel-734',
  version: '1.0.0',
  status: 'beta',
  category: 'full-stack',
  // Promoted. It is the only project here that takes money from a stranger,
  // and the correctness problems that come with that — overselling, double
  // crediting, replayed webhooks — are the ones worth being asked about.
  featured: true,
  desktopShortcut: true,

  tagline:
    'Booking and back office for an Accra hotel, with Paystack payments — and no room oversold or payment credited twice.',

  overview:
    'A guest books a room or a facility, pays by card or mobile money, and is confirmed by email, SMS or WhatsApp; the front desk sees the booking, checks them in, takes payment, and closes the month with occupancy, ADR and RevPAR. Around 28,000 lines of TypeScript across 178 files, a 20-model Postgres schema, and 405 tests over the arithmetic that must not be wrong: inventory, rates, tax, capacity, permissions and redaction.',

  problem:
    'Two bookings arriving in the same second must not take the same last room. A payment webhook delivered three times must credit once. A guest looking up a reservation must not be able to tell a wrong email from a wrong reference. None of these are visible in a demo, and all of them are expensive in a hotel — which is why most of the work in this repository is in the parts nobody sees.',

  solution:
    'Correctness is enforced at the only layer that can enforce it. Overselling is prevented by a per-room-type advisory lock and a re-check inside the same transaction, not by a check before it. Prices are recomputed server-side and no monetary value is accepted from the client. Payment credit is a compare-and-swap, so a retried webhook is a no-op rather than a second payment. Every amount is verified against Paystack’s API rather than trusted from the payload. And the whole system degrades: with no database it serves the sample content so the design stays reviewable, with no payment key it offers pay-at-hotel and says so, with no cron secret it refuses every job.',

  role: 'Sole designer and developer — requirements brief, design, data model, booking engine, payment integration, security model, back office and tests.',

  technologies: [
    'typescript',
    'nextjs',
    'react',
    'prisma',
    'postgresql',
    'sql',
    'authentication',
    'rest-apis',
    'tailwind',
    'accessibility',
    'testing',
    'vitest',
    'vercel',
    'software-architecture',
    'git',
  ],

  features: [
    'Availability and pricing engine: inventory counted against date ranges, base rates with recurring rules, per-date overrides and promo codes',
    'Booking creation under a per-room-type advisory lock with inventory re-checked inside the transaction, so two simultaneous bookings cannot oversell',
    'Paystack payments by card and mobile money, with both the webhook and the callback verified against the API and credited by compare-and-swap',
    'Confirmations by email, SMS and WhatsApp across six templates, with Ghana phone normalisation and four interchangeable transports',
    'Facility booking for dining, spa, pool and events, where a booking fits only if the busiest overlapping moment still has capacity',
    'Staff authentication with roles and capabilities, every privileged action asserted server-side and written to an audit log with before and after values',
    'Guest accounts and reference-plus-email booking lookup, throttled and matched in-query so a wrong email is indistinguishable from a wrong reference',
    'Front desk: check-in, check-out, cancellation, payment capture and room status, with check-out marking a room dirty rather than clean',
    'Reports on standard definitions — occupancy, ADR and RevPAR, extras and no-shows excluded from ADR, split stays allocated per night at the rate sold',
    'Three idempotent scheduled jobs behind a bearer-token endpoint that fails closed when its secret is unset, because the jobs cancel bookings',
    'A Ghana VAT and levy breakdown worked backwards from VAT-inclusive prices, with rates as configuration rather than constants',
    'Structured JSON logging with redaction by key and by shape, a health check that queries the database and answers 503, and a backup script that prints its own restore verification',
    'Security headers on every response — frame denial, nosniff, a referrer and permissions policy, HSTS in production only — and a preflight command that fails a deploy on the configuration mistakes a build cannot see',
  ],

  architecture:
    'Every rule that can be pure is pure: inventory, rate resolution, capacity arithmetic, tax, job selection, permissions and redaction are plain functions over plain data, which is why 405 tests need no database and no clock. The database layer sits behind one repository module, and every read works with or without a connection string — unset serves the sample content, set returns the same shapes from Postgres. Route groups separate the two audiences, and guards are per-page rather than per-layout: layouts and pages render in parallel, so a layout-level redirect still streamed the whole overview into the body of the 307.',

  challenges: [
    {
      challenge:
        'Every room and facility booking failed inside the transaction with "Failed to deserialize column of type void". The lock was correct and the query was not.',
      solution:
        '`pg_advisory_xact_lock` returns void, and Prisma cannot deserialize a void column. Confining the call to a CTE and selecting a constant out of it keeps the lock while giving Prisma an integer to read — and because the function is volatile and referenced in FROM, Postgres cannot optimise it away. The lock is transaction-scoped on purpose: Neon’s pooler runs in transaction mode, so a session-level lock would have leaked onto whichever connection the pooler handed out next.',
    },
    {
      challenge:
        'Payment gateways deliver webhooks more than once, and a hotel that credits a payment twice has a refund and a lost guest.',
      solution:
        'Credit is a compare-and-swap narrowed by the current status, so the second delivery updates nothing. The signature is a timing-safe hex HMAC-SHA512 of the raw body, and the amount is verified against Paystack’s own API rather than read from the payload — a mismatch is banked as received but never confirms the room. The confirmation message fires only on first application, so a retried webhook cannot text the guest twice either.',
    },
    {
      challenge:
        'A booking lookup that answers "no such reference" and "wrong email" differently is a guest-enumeration oracle, and one that answers instantly is a brute-force target.',
      solution:
        'The email is matched inside the query rather than compared afterwards, so both failures return the same nothing, and attempts are throttled on the reference. Guest sessions live in their own table behind their own cookie and cannot open the admin area at all — the two audiences share no credential.',
    },
    {
      challenge:
        'A rates screen is where a typo becomes money. A multiplier entered as 15 rather than 1.5 does not look wrong on the page.',
      solution:
        'Validation rejects the expensive mistakes specifically — multipliers out of range, more than two decimal places, implausible amounts, no-op rules, and promo codes carrying both a percentage and a flat amount — and every change is audited with its before and after values. Thirty-three tests cover that one screen.',
    },
    {
      challenge:
        'The accessibility pass found the palette failing where it was least visible: four translucent tokens below ratio, including every input placeholder at 2.9:1.',
      solution:
        'The contrast maths became a test over the palette rather than a one-off audit, so a future token cannot quietly fail. Three hand-rolled modals were replaced by one dialog with Escape, a focus trap and focus restoration, alongside a skip link, a visible focus ring, reduced-motion support and decorative media layers hidden from assistive technology.',
    },
    {
      challenge:
        'A Content Security Policy is the strongest header and the one most likely to break checkout: Paystack’s hosted page, its scripts and its redirects all have to survive it, and an untested policy fails in front of a paying guest.',
      solution:
        'It ships as Report-Only, with the reasoning written beside it in the config, while every header that cannot break a page — frame denial, nosniff, referrer and permissions policies — is enforced. HSTS is production-only, because pinning HTTPS on localhost breaks development for a year. Enforcing the CSP is a launch task, once the reports show what the real payment flow loads.',
    },
    {
      challenge:
        'The billing document looked like it should be a VAT invoice, and calling it one would have been a compliance claim rather than a feature.',
      solution:
        'It is labelled a statement, on the page itself. Ghana’s e-VAT is a clearance model: an invoice needs GRA VSDC approval and an embedded signature, so a document generated locally cannot be one however correct its arithmetic. The tax breakdown reflects the 2025 Act — the COVID levy gone, the cascade removed — and the tourism levy defaults to zero, because whether this hotel charges it is a question for its accountant.',
    },
  ],

  lessons: [
    'The interesting problems in a booking system are all concurrency and idempotency, and none of them are visible in a demo. The screens were the easy half.',
    'Degrading loudly beats failing quietly. No database serves the sample content, no payment key offers pay-at-hotel and says so, no cron secret refuses every job — each absence has one defined behaviour rather than a stack trace.',
    'Writing the rules as pure functions over plain data is what made 405 tests possible without a database or a clock, and it is the reason the arithmetic is the part I trust most.',
    'Naming a document honestly is a design decision. Calling the statement an invoice would have been a legal claim I could not support.',
  ],

  buildLog: {
    done: [
      'Design prototype — the full guest journey and the core staff screens, approved on sample data',
      'Prisma schema and Postgres behind one repository layer that still renders without a database',
      'Availability and pricing engine, server-side quoting, and booking creation safe under concurrency',
      'Staff authentication, roles and capabilities, per-page guards and an audit log',
      'Paystack payments, guest accounts and booking lookup, facility booking with capacity checks',
      'Rates, guests, reports, staff and facilities admin screens',
      'Scheduled jobs, confirmations across email, SMS and WhatsApp, policy pages and billing statements',
      'Accessibility and performance pass, error boundaries and loading states, structured logging, health check and backups',
      '32 hotel photographs matched to what each room type actually claims, converted from PNG to JPEG — 75 MB down to 7.8 MB',
      'Security headers, a Report-Only content security policy, and a preflight check that blocks a deploy missing anything a live booking needs',
    ],
    next: [
      'Launch: production database, Paystack live keys, domain and the first real booking',
      'Move the content security policy from Report-Only to enforced, once the real payment flow has been observed under it',
      'Legal review of the policy pages, which currently carry a notice saying they have not had one',
    ],
    updated: '2026-11-23',
  },

  /**
   * Captured against a seeded database with bookings made through the real
   * flow. Every guest name, phone number and figure is invented.
   */
  screenshots: [
    {
      src: '/projects/hotel-734/home.png',
      alt: 'The 734 home page: a dark hero reading "Land, work, sleep properly", an 18-room Accra hotel five minutes from Kotoka, with a date and guest search bar below it.',
      caption:
        'Eighteen rooms, five minutes from the airport. The search bar is the whole proposition — direct booking, confirmed immediately.',
      width: 1470,
      height: 801,
    },
    {
      src: '/projects/hotel-734/rooms.png',
      alt: 'Room listings showing Executive Queen, Deluxe King and Corner Studio as photographed cards with size, bed configuration, occupancy and a nightly rate marked inclusive of VAT and levies.',
      caption:
        'Six room types. Every rate is shown VAT-inclusive, because that is the figure a guest is actually quoted.',
      width: 1470,
      height: 803,
    },
    {
      src: '/projects/hotel-734/room-detail.png',
      alt: 'The Deluxe King page with a large photograph of the room and two smaller images of the bathroom and an alternative aspect, above the rate and a check-availability action.',
      caption:
        'Thirty-two generated images, matched to what each room type actually claims — no bath shot on a room advertised as shower-only. They stand in for photography that does not exist yet, and the hotel they depict is a design exercise rather than a building.',
      width: 1470,
      height: 806,
    },
    {
      src: '/projects/hotel-734/booking-room.png',
      alt: 'Step two of the booking flow, listing available room types for the chosen dates with per-night pricing, warnings where a room sleeps fewer guests than requested, a remaining-availability note, and a running total broken down in a side panel.',
      caption:
        'Availability and price are computed on the server for these exact dates. Rooms that cannot take the party size say so rather than failing later.',
      width: 1470,
      height: 802,
    },
    {
      src: '/projects/hotel-734/booking-extras.png',
      alt: 'Step three of the booking flow offering airport transfer, breakfast, late checkout and laundry, with breakfast and late checkout selected and the side panel total updated to include them.',
      caption:
        'Extras are priced per stay or per person as appropriate, and the total recalculates server-side — no monetary value is ever accepted from the browser.',
      width: 1470,
      height: 804,
    },
    {
      src: '/projects/hotel-734/booking-complete.png',
      alt: 'A confirmation screen reading "Room reserved" with a booking reference, the room, dates, nights and guests, a total and an outstanding balance, marked awaiting payment.',
      caption:
        'The reference is half of the lookup credential — the other half is the email it was booked with, matched inside the query so a wrong one is indistinguishable from a wrong reference.',
      width: 1470,
      height: 803,
    },
    {
      src: '/projects/hotel-734/admin-overview.png',
      alt: 'The staff overview for a single day: occupancy, arrivals, amount collected and a count of items needing attention, beside lists of guests arriving today and guests in house with check-in and check-out actions.',
      caption:
        'The front desk’s first screen. Every action on it asserts its capability on the server and writes an audit event.',
      width: 1470,
      height: 803,
    },
    {
      src: '/projects/hotel-734/admin-reservations.png',
      alt: 'The reservations table with status filters, listing guests with booking reference, room, dates, source and balance across checked-out, in-house, confirmed and pending-payment states.',
      caption:
        'Direct, phone, walk-in and channel bookings in one list. Balance and status are derived from payment rows rather than stored on the reservation.',
      width: 1470,
      height: 805,
    },
    {
      src: '/projects/hotel-734/admin-reports.png',
      alt: 'A reporting period with occupancy, ADR, RevPAR and amount collected, above a revenue breakdown separating room revenue from extras, and a note that two out-of-order rooms are still counted as available.',
      caption:
        'Rooms and extras are separated because ADR is a room-only figure. Out-of-order rooms still count as available — hiding them would flatter occupancy.',
      width: 1470,
      height: 809,
    },
    {
      src: '/projects/hotel-734/admin-report-definitions.png',
      alt: 'Revenue broken down by booking source and by room type, above a panel headed "How these are calculated" defining occupancy, ADR, RevPAR and how split stays are allocated.',
      caption:
        'The definitions are on the page. RevPAR is computed from the same inputs rather than as ADR times occupancy, so a rounding error cannot propagate.',
      width: 1470,
      height: 798,
    },
    {
      src: '/projects/hotel-734/admin-rates.png',
      alt: 'A four-week calendar of per-date rate overrides for one room type, with weekend nights highlighted at a raised price, above a list of promo codes showing discount, conditions and usage count.',
      caption:
        'A typed date beats every rule. Promo codes apply to the room subtotal only — a code meant to shift rooms should not also discount an airport transfer.',
      width: 1470,
      height: 799,
    },
    {
      src: '/projects/hotel-734/admin-availability.png',
      alt: 'A fourteen-day grid of every room against every date, colour-coded for booked, unpaid, free and out of order, with one Deluxe King marked out of order for the full fortnight.',
      caption:
        'Room by room, night by night. Unpaid holds are distinguished from confirmed bookings, because only one of them is revenue.',
      width: 1470,
      height: 802,
    },
    {
      src: '/projects/hotel-734/admin-staff.png',
      alt: 'The staff and roles screen listing an administrator, a manager, a front desk account and a housekeeping account with their roles and sign-in history, above a note that accounts are deactivated rather than deleted.',
      caption:
        'Accounts are deactivated, never deleted, so a payment keeps its author. The banner warning about a single administrator is the guard against locking yourself out.',
      width: 1470,
      height: 778,
    },
  ],
  // The repository is private — a GitHub link here answered 404 to everyone
  // but its owner, which is a broken button on a featured project. The note
  // below renders as "Source withheld" with the reason, instead. If the
  // repository is made public, restore `github` and delete the note.
  links: {},
  // Dates are taken from the repository history rather than from memory. For
  // the projects that began as coursework the real start is earlier, but an
  // approximate date nobody can check is worth less than a precise one that
  // anyone can.
  dateStarted: '2026-01',

  publicationNote:
    'Client work for a hotel that has not launched yet, so the repository is private. The screenshots are from a seeded database with invented guests. I am glad to walk through the code — the booking lock, the payment webhook and the security model — in an interview.',
};
