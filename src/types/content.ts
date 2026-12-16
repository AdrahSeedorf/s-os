/**
 * The S-OS content model.
 *
 * Two rules govern everything in this file:
 *
 *   1. Optional means genuinely absent, never "empty". A project with no live
 *      demo omits `links.live` rather than setting it to ''. Applications then
 *      branch on presence, so a missing GitHub URL hides the button instead of
 *      rendering one that goes nowhere.
 *
 *   2. Cross-references are ids, never duplicated objects. A project lists
 *      technology ids that must resolve against the skills registry; the Skills
 *      application derives its project evidence by reversing that relationship.
 *      Neither side maintains a list the other could contradict.
 */

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

/** An ISO-8601 date, `YYYY-MM` or `YYYY-MM-DD`. Stored as a string because
 *  month precision is often all that is known, and Date would imply a day. */
export type IsoDate = string;

export interface ExternalLink {
  readonly label: string;
  readonly url: string;
}

// ---------------------------------------------------------------------------
// Skills — also the controlled vocabulary for project technologies
// ---------------------------------------------------------------------------

/**
 * Deliberately not percentages.
 *
 * A number invites a comparison it cannot support: "React 85%" means nothing to
 * a reviewer and is trivially inflated. Named tiers force an honest claim, and
 * every claim is backed by the projects that demonstrate it.
 */
export type SkillLevel = 'experienced' | 'proficient' | 'working-knowledge' | 'learning';

export const SKILL_LEVEL_LABEL: Readonly<Record<SkillLevel, string>> = {
  experienced: 'Experienced',
  proficient: 'Proficient',
  'working-knowledge': 'Working Knowledge',
  learning: 'Learning',
};

/** Ordered strongest to weakest, for sorting within a category. */
export const SKILL_LEVEL_ORDER: readonly SkillLevel[] = [
  'experienced',
  'proficient',
  'working-knowledge',
  'learning',
];

export type SkillCategory =
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'cloud'
  | 'security'
  | 'tools'
  | 'practices';

export const SKILL_CATEGORY_LABEL: Readonly<Record<SkillCategory, string>> = {
  languages: 'Programming Languages',
  frontend: 'Frontend',
  backend: 'Backend',
  databases: 'Databases',
  cloud: 'Cloud',
  security: 'Security',
  tools: 'Tools & Version Control',
  practices: 'Practices',
};

export type SkillId = string;

export interface Skill {
  readonly id: SkillId;
  readonly name: string;
  readonly category: SkillCategory;
  readonly level: SkillLevel;
  /** One line shown in the Skills application. Concrete, not aspirational. */
  readonly note?: string;
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

/**
 * Honest lifecycle states. `in-development` and `planned` are first-class
 * rather than something to hide: a portfolio that shows work in progress reads
 * as active, provided the incomplete entries carry a real build log.
 */
export type ProjectStatus = 'stable' | 'beta' | 'in-development' | 'planned';

export const PROJECT_STATUS_LABEL: Readonly<Record<ProjectStatus, string>> = {
  stable: 'Stable',
  beta: 'Beta',
  'in-development': 'In Development',
  planned: 'Planned',
};

export type ProjectCategory =
  'systems' | 'full-stack' | 'university' | 'security' | 'experiments';

export const PROJECT_CATEGORY_LABEL: Readonly<Record<ProjectCategory, string>> = {
  systems: 'Systems & Tooling',
  'full-stack': 'Full-Stack Development',
  university: 'University',
  security: 'Security',
  experiments: 'Experiments',
};

export interface Screenshot {
  readonly src: string;
  /** Describes what the screenshot shows, for readers who cannot see it.
   *  Required — a screenshot gallery is the least accessible part of a
   *  portfolio and the easiest to fix. */
  readonly alt: string;
  readonly caption?: string;
  readonly width: number;
  readonly height: number;
}

export interface ChallengeSolution {
  readonly challenge: string;
  readonly solution: string;
}

/** Progress record for work that is not finished. Shown in place of the
 *  feature list so an incomplete project still says something substantial. */
export interface BuildLog {
  readonly done: readonly string[];
  readonly next: readonly string[];
  readonly updated: IsoDate;
}

/**
 * How a project can actually be experienced.
 *
 * A discriminated union rather than a pile of optional fields, because the
 * options are genuinely exclusive and each needs different data — a live site
 * needs a URL and an embeddability decision, a recording needs dimensions to
 * reserve space. Modelling it as `videoUrl?` plus `liveUrl?` plus `embeddable?`
 * would allow states like "a video that is embeddable", which means nothing.
 *
 * Absent means source-only: the code is on GitHub and there is nothing to run.
 * That is a legitimate answer and the application says so plainly rather than
 * leaving a reader wondering whether a button failed to load.
 *
 * The union is the extension point. A WebAssembly variant — compiling a C++
 * project with Emscripten and running it in the S-OS terminal — is the natural
 * next member, and adding it is a contained change here plus one branch in the
 * project window. It is deliberately not declared until it can be rendered:
 * a variant nothing implements is a promise the type system cannot keep.
 */
export type ProjectDemo =
  | {
      readonly kind: 'live';
      /** The deployed application. */
      readonly url: string;
      /**
       * Whether it may run inside an S-OS window.
       *
       * Set true only after checking that the deployed site actually renders
       * in a frame. Most applications send X-Frame-Options or a restrictive
       * frame-ancestors policy, and anything behind a login breaks in a
       * third-party frame because browsers block the cookies it needs.
       */
      readonly embeddable: boolean;
      /** Shown beside the demo — sign-in details, or what to try first. */
      readonly note?: string;
    }
  | {
      readonly kind: 'video';
      readonly src: string;
      /** Shown before playback begins, so the tab is not a black rectangle. */
      readonly poster?: string;
      /** Required, so the player reserves its space and the layout does not
       *  jump when the file loads. */
      readonly width: number;
      readonly height: number;
      readonly caption?: string;
    };

export const DEMO_KIND_LABEL: Readonly<Record<ProjectDemo['kind'], string>> = {
  live: 'Live application',
  video: 'Screen recording',
};

/**
 * A produced video about a project — a launch film, a walkthrough.
 *
 * Separate from `ProjectDemo` because it answers a different question. A demo
 * is how the project can be run; these are shown alongside it, and a project
 * can have a live site and several videos at once.
 */
export interface ProjectVideo {
  readonly src: string;
  /** Required: the file is not fetched until play, so without a poster the
   *  player is a black rectangle. */
  readonly poster: string;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly caption: string;
}

export interface ProjectLinks {
  readonly github?: string;
  readonly docs?: string;
  readonly caseStudy?: string;
}

export interface TeamContext {
  readonly size: number;
  /** What Seedorf personally built. The first thing a reviewer looks for on a
   *  group project, and the thing most portfolios leave ambiguous. */
  readonly contribution: string;
}

export type ProjectId = string;

export interface Project {
  readonly id: ProjectId;
  /** Human name, e.g. "Hotel Management System". */
  readonly displayName: string;
  /** OS-flavoured name shown on desktop icons, e.g. "HotelManager.exe". */
  readonly executable: string;
  /** Key into the program icon registry (Milestone 2). */
  readonly icon: string;
  readonly version: string;
  readonly status: ProjectStatus;
  readonly category: ProjectCategory;

  /** Appears in Recruiter Mode and gets a desktop shortcut. Keep to 3–5. */
  readonly featured: boolean;
  readonly desktopShortcut: boolean;

  /** One sentence. Used in search results, cards and link previews. */
  readonly tagline: string;
  readonly overview: string;
  readonly problem?: string;
  readonly solution?: string;
  /** Always populated, including for solo work — reviewers ask. */
  readonly role: string;
  readonly team?: TeamContext;

  /** Skill ids. Every entry must resolve against the skills registry; a test
   *  enforces this, so a typo fails the build rather than silently dropping a
   *  technology from the Skills application. */
  readonly technologies: readonly SkillId[];
  readonly features: readonly string[];
  readonly architecture?: string;
  readonly challenges: readonly ChallengeSolution[];
  readonly lessons: readonly string[];
  readonly buildLog?: BuildLog;

  readonly screenshots: readonly Screenshot[];
  readonly videos?: readonly ProjectVideo[];
  readonly links: ProjectLinks;

  /**
   * How this project can be experienced, if at all. Absent means source-only.
   */
  readonly demo?: ProjectDemo;

  readonly dateStarted: IsoDate;
  readonly dateCompleted?: IsoDate;

  /**
   * Set when publication is restricted — university IP, an industry partner
   * agreement, an NDA. Applications show the note and suppress source and demo
   * actions. Modelling this explicitly keeps a restriction from being solved by
   * quietly deleting the project.
   */
  readonly publicationNote?: string;

  /**
   * Set when only the source is private and the project itself is public — a
   * launched product with a closed repository. Unlike `publicationNote` it
   * leaves the demo and videos alone.
   */
  readonly sourceNote?: string;
}

// ---------------------------------------------------------------------------
// Profile, experience, education
// ---------------------------------------------------------------------------

export type AvailabilityStatus =
  'seeking-internship' | 'seeking-graduate' | 'open' | 'unavailable';

export const AVAILABILITY_LABEL: Readonly<Record<AvailabilityStatus, string>> = {
  'seeking-internship': 'Seeking Internship',
  'seeking-graduate': 'Seeking Graduate Role',
  open: 'Open to Opportunities',
  unavailable: 'Not Currently Available',
};

/**
 * One dated step in the story, for the About application's timeline.
 *
 * The image is optional and that is deliberate rather than lazy: an entry with
 * nothing to show still has a date and a sentence, so the timeline reads
 * correctly with no photographs at all and simply gets richer as they arrive.
 * A placeholder frame saying "photo pending" would be the alternative, and it
 * would make a finished section look unfinished for as long as it took to go
 * and take the picture.
 */
export interface JourneyEntry {
  readonly id: string;
  /** Month precision. Days are noise at this scale and invite false accuracy. */
  readonly date: IsoDate;
  /** Absent means a moment rather than a span. */
  readonly endDate?: IsoDate;
  readonly title: string;
  /** One or two sentences. This is a timeline, not the bio. */
  readonly detail: string;
  readonly image?: Screenshot;
}

export interface Profile {
  readonly name: string;
  readonly displayName: string;
  readonly title: string;
  readonly location: string;
  readonly availability: AvailabilityStatus;
  readonly workRights?: string;
  /** Two or three sentences. The first paragraph a recruiter reads. */
  readonly summary: string;
  /** Longer narrative for the About application. */
  readonly bio: readonly string[];
  /** Three to five short statements of what he is aiming at. */
  readonly focus: readonly string[];
  /** The story in order, oldest first. Empty renders nothing at all. */
  readonly journey: readonly JourneyEntry[];
  readonly email?: string;
  readonly github?: string;
  readonly linkedin?: string;
  readonly website?: string;
  /**
   * Personal accounts. Separated from `github` and `linkedin` in the type as
   * well as in the interface, because they are a different kind of link and
   * the two professional ones must never end up visually equal to them.
   */
  readonly x?: string;
  readonly instagram?: string;
  readonly avatar?: Screenshot;
}

export interface Experience {
  readonly id: string;
  readonly organisation: string;
  readonly role: string;
  readonly location?: string;
  readonly startDate: IsoDate;
  /** Absent means current. */
  readonly endDate?: IsoDate;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly technologies: readonly SkillId[];
}

export interface Education {
  readonly id: string;
  readonly institution: string;
  readonly qualification: string;
  readonly location?: string;
  readonly startDate: IsoDate;
  readonly endDate?: IsoDate;
  readonly expected: boolean;
  readonly highlights: readonly string[];
}

export type CertificationStatus = 'completed' | 'in-progress' | 'planned';

export interface Certification {
  readonly id: string;
  readonly name: string;
  readonly issuer: string;
  readonly status: CertificationStatus;
  readonly issued?: IsoDate;
  readonly expires?: IsoDate;
  readonly credentialUrl?: string;
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export type DocumentKind = 'resume' | 'certificate' | 'case-study' | 'report' | 'architecture';

export interface PortfolioDocument {
  readonly id: string;
  readonly name: string;
  /** Rendered as a filename in Explorer, e.g. "Resume.pdf". */
  readonly fileName: string;
  readonly kind: DocumentKind;
  readonly description?: string;
  /** Absent while the document is still being prepared; Explorer then shows
   *  it as unavailable rather than serving a 404. */
  readonly src?: string;
  readonly sizeBytes?: number;
  readonly updated?: IsoDate;
  readonly relatedProjectId?: ProjectId;
}

// ---------------------------------------------------------------------------
// Snapshot
// ---------------------------------------------------------------------------

/**
 * Everything the OS knows, in one immutable object.
 *
 * In V1 this is assembled from static files at module load. In V2 the server
 * builds the same shape from a database and hands it to the client shell.
 * Because every accessor reads a snapshot rather than importing data directly,
 * that swap touches one file.
 */
export interface ContentSnapshot {
  readonly profile: Profile;
  readonly skills: readonly Skill[];
  readonly projects: readonly Project[];
  readonly experience: readonly Experience[];
  readonly education: readonly Education[];
  readonly certifications: readonly Certification[];
  readonly documents: readonly PortfolioDocument[];
}
