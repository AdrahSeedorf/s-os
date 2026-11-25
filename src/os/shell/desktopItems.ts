import { getFeaturedProjects, getProjects } from '@/lib/content';
import { applications } from '@/os/registry/applications';
import type { SessionKind } from '@/stores/systemStore';

/**
 * What appears on the desktop.
 *
 * Derived, not authored. Applications opt in with `desktopShortcut`, projects
 * opt in with the same flag in their content file, and this function merges
 * the two. Nobody maintains a separate list of desktop icons that could drift
 * out of step with what is actually installed.
 *
 * Programs come first, then projects, because the professional fast-tracks are
 * what a recruiter needs and the projects are what they explore afterwards.
 *
 * ── WHY THE PROJECT SET DEPENDS ON WHO IS LOOKING ──────────────────────────
 *
 * A recruiter gets the featured shortlist: the work that would be chosen for
 * them if they only had time for a few. That includes the team project, which
 * carries no desktop shortcut of its own — there is no source and no demo to
 * go and open — but is the one piece of evidence here for working with a
 * client, so it is the last thing to leave a recruiter's desktop.
 *
 * A guest gets everything that rewards opening: the authored `desktopShortcut`
 * set, plus every project that did not make the shortlist. Someone who said
 * they are here to look around should be shown MORE than the summary, not a
 * tidied version of it.
 *
 * So neither set contains the other, which is the property that makes this a
 * different selection rather than a filter, and `desktopItems.test.ts` fails
 * if that stops being true. Everything stays in All Programs, Explorer, search
 * and the terminal for both audiences regardless.
 */

export interface DesktopItem {
  /** Unique within the desktop, used for selection and keyboard focus. */
  key: string;
  label: string;
  icon: string;
  appId: string;
  params?: Record<string, string>;
  /** Read out after the label, so a screen-reader user knows what the icon
   *  opens before deciding to activate it. */
  description: string;
}

export function getDesktopItems(session: SessionKind = 'guest'): readonly DesktopItem[] {
  const programs: DesktopItem[] = applications
    .filter((app) => app.desktopShortcut === true && app.hidden !== true)
    .map((app) => ({
      key: `app:${app.id}`,
      label: app.name,
      icon: app.icon,
      appId: app.id,
      description: app.description,
    }));

  const chosen =
    session === 'recruiter'
      ? getFeaturedProjects()
      : getProjects().filter(
          (project) =>
            project.status !== 'planned' && (project.desktopShortcut || !project.featured),
        );

  const projects: DesktopItem[] = chosen.map((project) => ({
    key: `project:${project.id}`,
    // Desktop icons use the executable name — the detail that makes a project
    // read as an installed program rather than a portfolio card.
    label: project.executable,
    icon: project.icon,
    appId: 'project',
    params: { projectId: project.id },
    description: project.tagline,
  }));

  return [...programs, ...projects];
}
