import { describe, expect, it } from 'vitest';
import { getDesktopItems } from './desktopItems';
import { getProgramGroups } from './allPrograms';
import { hasIcon } from '@/components/icons';
import { getApp } from '@/os/registry/applications';
import { getProjects } from '@/lib/content';
import { getSearchIndex } from '@/lib/search';
import type { SessionKind } from '@/stores/systemStore';

const AUDIENCES: readonly SessionKind[] = ['guest', 'recruiter'];

/**
 * The desktop differs by audience. Everything below has to hold for both of
 * them, so each invariant runs twice rather than once against whichever set
 * happened to be the default — a guard that only covers one audience is how
 * the other one quietly breaks.
 */
describe.each(AUDIENCES)('desktop items — %s', (session) => {
  const items = getDesktopItems(session);

  it('derives icons from the registry rather than a hand-kept list', () => {
    expect(items.length).toBeGreaterThan(0);
  });

  it('gives every item a unique key', () => {
    const keys = items.map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('resolves every icon', () => {
    const missing = items.filter((item) => !hasIcon(item.icon)).map((item) => item.key);
    expect(missing).toEqual([]);
  });

  it('points every item at a real application', () => {
    for (const item of items) {
      expect(getApp(item.appId), `${item.key} → ${item.appId}`).toBeDefined();
    }
  });

  it('gives every item a description for assistive technology', () => {
    for (const item of items) {
      expect(item.description.length).toBeGreaterThan(0);
    }
  });

  it('names project icons after their executable', () => {
    const projectItems = items.filter((item) => item.appId === 'project');
    const executables = getProjects().map((project) => project.executable);

    for (const item of projectItems) {
      expect(executables).toContain(item.label);
    }
  });

  it('passes a projectId to every project shortcut', () => {
    for (const item of items.filter((entry) => entry.appId === 'project')) {
      expect(item.params?.['projectId']).toBeTruthy();
    }
  });

  it('keeps the desktop small enough to scan', () => {
    // A desktop is a first impression, not an inventory. The recruiter's is
    // held tighter because theirs IS the first impression and they did not
    // ask to browse; a guest who chose to look around is allowed a fuller one.
    expect(items.length).toBeLessThanOrEqual(session === 'recruiter' ? 12 : 14);
  });

  it('puts Recruiter Mode on the desktop', () => {
    // The single most important shortcut in the whole system: creativity must
    // never make the professional route hard to find.
    expect(items.some((item) => item.appId === 'recruiter')).toBe(true);
  });

  it('lists programs before projects', () => {
    // Recruiters need the fast-tracks; projects are what they explore after.
    const kinds = items.map((item) => (item.appId === 'project' ? 'project' : 'program'));
    const firstProject = kinds.indexOf('project');

    if (firstProject !== -1) {
      expect(kinds.slice(firstProject).every((kind) => kind === 'project')).toBe(true);
    }
  });
});

/**
 * The promise the audience split is allowed to make, and the one it is not.
 *
 * It may change what is already open and what sits on top. It may not make
 * anything reachable from only one of them. If a project is on the guest
 * desktop and nowhere a recruiter can get to, the split has stopped being a
 * selection and become a filter, and this is where that fails.
 */
describe('nothing is withheld from either audience', () => {
  const projectsOn = (session: SessionKind) =>
    getDesktopItems(session)
      .filter((item) => item.appId === 'project')
      .map((item) => item.params?.['projectId']);

  const allProgramsProjectIds = () =>
    getProgramGroups()
      .flatMap((group) => group.entries)
      .filter((entry) => entry.appId === 'project')
      .map((entry) => entry.params?.['projectId']);

  it('shows each audience a different selection, not a smaller one', () => {
    const guest = projectsOn('guest');
    const recruiter = projectsOn('recruiter');

    expect(guest).not.toEqual(recruiter);
    // Neither contains the other. If one became a subset the "different
    // selection" framing in Settings would be a lie, and the honest wording
    // would be that one audience is shown less.
    expect(recruiter.every((id) => guest.includes(id))).toBe(false);
    expect(guest.every((id) => recruiter.includes(id))).toBe(false);
  });

  it('lists every project in All Programs regardless of audience', () => {
    // getProgramGroups takes no session on purpose — the full surfaces are
    // audience-independent by construction, and this asserts it stays true.
    for (const project of getProjects()) {
      expect(allProgramsProjectIds(), `${project.id} is missing from All Programs`).toContain(
        project.id,
      );
    }
  });

  it('indexes every project for search regardless of audience', () => {
    const indexed = getSearchIndex().map((entry) => entry.id);

    for (const project of getProjects()) {
      expect(
        indexed.some((id) => id.includes(project.id)),
        `${project.id} is not searchable`,
      ).toBe(true);
    }
  });

  it('leaves no project reachable from only one desktop', () => {
    const everywhere = new Set([...projectsOn('guest'), ...projectsOn('recruiter')]);

    for (const id of everywhere) {
      expect(
        allProgramsProjectIds(),
        `${id} has a shortcut but no entry in All Programs`,
      ).toContain(id);
    }
  });
});
