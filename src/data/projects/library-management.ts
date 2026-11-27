import type { Project } from '@/types/content';

/**
 * The Library Management System.
 *
 * The one project here that is mostly other people's code — or rather, a
 * first-year version of Seedorf's own, treated as legacy. It is the only entry
 * that evidences the part of the job that is repair rather than construction,
 * which is why it earns a featured slot despite being the smallest.
 */
export const libraryManagement: Project = {
  id: 'library-management',
  displayName: 'Library Management System',
  executable: 'LibraryManager.jar',
  icon: 'library',
  version: '1.0.0',
  status: 'stable',
  category: 'university',
  featured: true,
  desktopShortcut: true,

  tagline:
    'A first-year Java assignment treated as legacy code: eleven defects, each reproduced by running the program before it was fixed, each pinned by a regression test.',

  overview:
    'A console application managing a book catalogue, a patron register, loans and a reservation queue, persisted to CSV. The application itself is modest. What the repository documents is the repair: every defect was found by compiling and running the program rather than by reading it, each one has a test that fails against the original commit, and the history carries one commit per fix explaining the failure it caused rather than the line it changed. Against the original commit 8 of 36 shell cases passed; against the current code all 41 JUnit tests pass.',

  problem:
    'Inherited code that appears to work is the normal condition of professional software, and reading it is not how you find out what is wrong with it. This program ran, printed a menu and accepted input — and silently destroyed six books and five patrons every time someone started it and chose Exit.',

  solution:
    'Reproduce first, then fix. Every defect was demonstrated with a concrete before-and-after before a line changed, which is what makes each fix verifiable by someone who was not there. The rules were then consolidated: four methods on the model classes existed but were never called because the manager re-implemented all of them inline, so every loan rule existed twice and the copies had drifted. That drift was the direct cause of one of the defects.',

  role: 'Sole developer — original assignment, then the full defect audit, repair, test suite, Maven conversion and CI.',

  technologies: [
    'java',
    'maven',
    'junit',
    'legacy-code',
    'testing',
    'ci-cd',
    'git',
    'github',
  ],

  features: [
    'Book catalogue, patron register, loans with due and return dates, and a reservation queue',
    'Quote-aware CSV reading and writing, so a comma in a title no longer corrupts the file',
    'Input handling that survives non-numeric text and end of input, making the program scriptable',
    'Loan rules enforced in one place rather than duplicated between the model and the manager',
    '41 JUnit tests — a console suite that drives the menus as a person would and checks both output and files, plus a model suite',
    'GitHub Actions running the suite on JDK 17 and 21, and running the packaged jar against a copy of the data to check it round-trips',
  ],

  challenges: [
    {
      challenge:
        'The program read the patron file under a name that differed only in case from the file on disk. It worked on the machine it was written on and failed completely anywhere else.',
      solution:
        'Fixed the name, and added a test that runs against the real filenames. macOS being case-insensitive by default is precisely the kind of environmental difference that a test on one developer machine will never catch, and CI on Linux now does.',
    },
    {
      challenge:
        'The return path never checked who held a book, and the loan file was written but never read — so it could not have checked. A patron who had borrowed nothing could return someone else’s book and finish on minus one books borrowed, written straight back to the patron file.',
      solution:
        'Loans are now read back and ownership is verified before a return is accepted. The negative count had been guarded against in an unused model method all along; the manager’s inline copy had simply drifted away from it, which is the concrete argument for not duplicating a rule.',
    },
    {
      challenge:
        'A defect list is easy to write and hard to trust. A reader has no reason to believe eleven bugs existed rather than eleven refactors being described dramatically.',
      solution:
        'Each defect carries its reproduction — the exception and line number, or the before-and-after record counts — and each has a test that fails when checked out against the original commit. The claim is falsifiable, which is the only kind worth making in a portfolio.',
    },
  ],

  lessons: [
    'Running the program found every defect. Reading it had found none of them, twice.',
    'A rule implemented in two places is not duplicated code, it is two rules that will eventually disagree — and the disagreement is what reaches the user.',
    'One commit per fix, named for the failure rather than the change, turns a git history into documentation that a reviewer can actually follow.',
  ],

  /**
   * A console application, so these are terminal captures. They are chosen to
   * show behaviour rather than menus: one loan carried from request through a
   * queued reservation to a return, plus the test run that backs the claim.
   * The two that matter are the refusal and the handoff — a screenshot of a
   * menu proves nothing a reader could not have assumed.
   */
  screenshots: [
    {
      src: '/projects/library-management/tests.png',
      alt: 'Maven surefire output listing nested test classes for round trips, malformed input, validation, reservations, loans, listings, book removal, data integrity and input handling, ending with "Tests run: 41, Failures: 0, Errors: 0, Skipped: 0".',
      caption:
        '41 tests, grouped by the defect class each one guards. The console suite drives the menus as a person would and checks the files afterwards, which is the only way to test a program whose interface is standard input.',
      width: 1470,
      height: 1124,
    },
    {
      src: '/projects/library-management/loan.png',
      alt: 'The main menu and loans sub-menu, followed by a loan of The Hobbit by J.R.R. Tolkien to patron 1004, answering with the borrower name Ada Lovelace and a due date.',
      caption:
        'A loan, from the menu to the due date. The reservation list is checked straight afterwards and reports that nobody is waiting.',
      width: 1470,
      height: 1044,
    },
    {
      src: '/projects/library-management/reserve.png',
      alt: 'A second attempt to loan the same book, answered with "has already been loaned out", an offer to reserve it, and after entering patron 1002 the confirmation that Grace Hopper is number one in the queue.',
      caption:
        'Asking for a book that is out offers the queue rather than refusing. A patron already holding the book, or already waiting, is turned away — otherwise joining twice would be a way to jump your own place.',
      width: 1470,
      height: 1023,
    },
    {
      src: '/projects/library-management/reservations.png',
      alt: 'The reservations view showing The Hobbit by J.R.R. Tolkien, currently with Ada Lovelace and due 2026-12-18, with Grace Hopper first in the queue and the date she started waiting.',
      caption:
        'The queue names who holds the book now, when it is due back, and how long each person has been waiting.',
      width: 1470,
      height: 1101,
    },
    {
      src: '/projects/library-management/return.png',
      alt: 'A return attempted with the wrong patron, refused with "The Hobbit is on loan to Ada Lovelace, not to Linus Torvalds. Nothing has been changed." Below it the correct return succeeds and the program reports the book has been set aside for Grace Hopper, who has been waiting since 2026-11-27.',
      caption:
        'The refusal is one of the eleven defects, made visible. The original decremented the borrow count on whoever was typed in — so the real borrower stayed credited forever while an unrelated patron went to minus one, and that negative was written back to the patron file. Underneath, the correct return closes the loan and hands the book straight to the person at the front of the queue.',
      width: 1470,
      height: 1324,
    },
  ],
  links: {
    github: 'https://github.com/AdrahSeedorf/library-management',
  },
  // Dates are taken from the repository history rather than from memory. For
  // the projects that began as coursework the real start is earlier, but an
  // approximate date nobody can check is worth less than a precise one that
  // anyone can.
  dateStarted: '2026-08',
  dateCompleted: '2026-08',
};
