import { create } from 'zustand';

/**
 * The S-OS session state machine.
 *
 * Phases are modelled explicitly rather than as a pile of booleans. With
 * `isBooting`, `isLoggedIn` and `isShuttingDown` as separate flags, states like
 * "booting while shutting down" are representable but meaningless, and every
 * consumer has to remember the correct combination. One phase makes the
 * impossible states unrepresentable and the transitions testable in isolation.
 *
 *   off ──power on──► booting ──complete──► login ──enter──► desktop
 *                                             ▲                 │
 *                                             └──── log off ◄────┤
 *                                                                │
 *   off ◄── shutdown ◄─────────── shutting-down ◄────────────────┘
 */

export type SystemPhase = 'off' | 'booting' | 'login' | 'desktop' | 'shutting-down';

/**
 * Who the visitor says they are. Not authentication — S-OS has no accounts and
 * nothing to protect. It records intent, and the shell arranges itself around
 * it: a recruiter is shown the shortlist and the summary, a guest is shown the
 * whole disk and the engineering.
 *
 * NOTHING IS WITHHELD FROM EITHER. Every program stays installed, every
 * project stays in All Programs, Explorer, search and the terminal, and a test
 * asserts exactly that. The session changes what is already open and what is
 * on top, never what exists — a portfolio that hides work from the wrong
 * visitor has failed at the only job it has.
 *
 * There used to be a third kind, `demo`, for someone who typed the displayed
 * credentials. It differed from `guest` in one string on a badge, which is not
 * a distinction a test can defend, so signing in is now a flag rather than a
 * kind.
 */
export type SessionKind = 'guest' | 'recruiter';

export interface SystemState {
  phase: SystemPhase;
  session: SessionKind | null;
  /** Whether they came in through the credential form rather than one of the
   *  one-click routes. Cosmetic — it changes the badge and nothing else. */
  signedIn: boolean;
  /** True when the boot animation was shortened for a returning visitor. */
  quickBoot: boolean;
  /** Set when entry should open an application immediately — a deep link, or
   *  Recruiter Mode. Consumed and cleared by the shell once handled. */
  pendingAppId: string | null;
  loginError: string | null;

  powerOn: (options?: { quick?: boolean }) => void;
  completeBoot: () => void;
  /** Jump straight past boot. Used by the skip control and by deep links,
   *  where a visitor arriving from a job application should not sit through a
   *  startup animation. */
  skipBoot: () => void;
  enterDesktop: (session: SessionKind, options?: { appId?: string }) => void;
  /** Change audience without logging off. The login screen asks a question
   *  people answer wrongly — "guest" sounds like the modest choice — so the
   *  answer has to be one click to revise from inside. */
  setSession: (session: SessionKind) => void;
  attemptLogin: (username: string, password: string) => boolean;
  logOff: () => void;
  restart: () => void;
  shutdown: () => void;
  completeShutdown: () => void;
  consumePendingApp: () => string | null;
  clearLoginError: () => void;
}

/**
 * The demo credentials, displayed on the login screen rather than hidden.
 *
 * Making a visitor guess a password is a puzzle nobody agreed to solve, and
 * the account grants nothing — every route in is equivalent. The credentials
 * exist for the texture of the thing, not for access control.
 */
export const DEMO_CREDENTIALS = {
  username: 'guest',
  password: 'portfolio',
} as const;

export const useSystemStore = create<SystemState>()((set, get) => ({
  phase: 'off',
  session: null,
  signedIn: false,
  quickBoot: false,
  pendingAppId: null,
  loginError: null,

  powerOn: (options) => {
    set({
      phase: 'booting',
      quickBoot: options?.quick ?? false,
      session: null,
      signedIn: false,
      loginError: null,
    });
  },

  completeBoot: () => {
    if (get().phase !== 'booting') return;
    set({ phase: 'login' });
  },

  skipBoot: () => {
    const { phase } = get();
    if (phase !== 'booting' && phase !== 'off') return;
    set({ phase: 'login' });
  },

  enterDesktop: (session, options) => {
    set({
      phase: 'desktop',
      session,
      loginError: null,
      // A recruiter asked for a summary, so give them one without a click. A
      // guest asked to look around, and opening something for them would be
      // answering a question they did not ask.
      pendingAppId: options?.appId ?? (session === 'recruiter' ? 'recruiter' : null),
    });
  },

  setSession: (session) => {
    // Deliberately does not queue Recruiter Mode. Switching from inside is a
    // correction, and a window appearing over whatever they were reading is
    // not what a correction should feel like.
    if (get().session === session) return;
    set({ session });
  },

  attemptLogin: (username, password) => {
    const matches =
      username.trim().toLowerCase() === DEMO_CREDENTIALS.username &&
      password === DEMO_CREDENTIALS.password;

    if (!matches) {
      set({ loginError: 'The username or password is incorrect.' });
      return false;
    }

    set({ signedIn: true });
    get().enterDesktop('guest');
    return true;
  },

  logOff: () => {
    set({
      phase: 'login',
      session: null,
      signedIn: false,
      pendingAppId: null,
      loginError: null,
    });
  },

  restart: () => {
    // Returning to a shortened boot rather than the full sequence: a restart is
    // a deliberate act by someone already inside, not a first impression.
    set({
      phase: 'booting',
      quickBoot: true,
      session: null,
      signedIn: false,
      pendingAppId: null,
    });
  },

  shutdown: () => {
    set({ phase: 'shutting-down', session: null, signedIn: false, pendingAppId: null });
  },

  completeShutdown: () => {
    if (get().phase !== 'shutting-down') return;
    set({ phase: 'off', quickBoot: false });
  },

  consumePendingApp: () => {
    const { pendingAppId } = get();
    if (pendingAppId !== null) set({ pendingAppId: null });
    return pendingAppId;
  },

  clearLoginError: () => set({ loginError: null }),
}));

/** Test helper. Resets the machine without reaching into store internals. */
export function resetSystemStore(): void {
  useSystemStore.setState({
    phase: 'off',
    session: null,
    signedIn: false,
    quickBoot: false,
    pendingAppId: null,
    loginError: null,
  });
}
