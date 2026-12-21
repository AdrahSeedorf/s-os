import { beforeEach, describe, expect, it } from 'vitest';
import { resetSystemStore, useSystemStore } from './systemStore';
import { BOOT_BUDGET_MS, QUICK_BOOT_BUDGET_MS, bootLines } from '@/os/boot/bootSequence';

const state = () => useSystemStore.getState();

beforeEach(() => {
  resetSystemStore();
});

describe('session lifecycle', () => {
  it('starts powered off', () => {
    expect(state().phase).toBe('off');
    expect(state().session).toBeNull();
  });

  it('runs off → booting → welcome → desktop', () => {
    state().powerOn();
    expect(state().phase).toBe('booting');

    state().completeBoot();
    expect(state().phase).toBe('welcome');

    state().enterDesktop('guest');
    expect(state().phase).toBe('desktop');
    expect(state().session).toBe('guest');
  });

  it('shortens the boot for returning visitors', () => {
    state().powerOn({ quick: true });
    expect(state().quickBoot).toBe(true);
  });

  it('returns to welcome on log off, keeping the system on', () => {
    state().powerOn();
    state().completeBoot();
    state().enterDesktop('guest');
    state().logOff();

    expect(state().phase).toBe('welcome');
    expect(state().session).toBeNull();
  });

  it('restarts into a shortened boot rather than the full sequence', () => {
    state().powerOn();
    state().completeBoot();
    state().enterDesktop('guest');
    state().restart();

    expect(state().phase).toBe('booting');
    expect(state().quickBoot).toBe(true);
    expect(state().session).toBeNull();
  });

  it('runs desktop → shutting down → off', () => {
    state().powerOn();
    state().completeBoot();
    state().enterDesktop('guest');

    state().shutdown();
    expect(state().phase).toBe('shutting-down');

    state().completeShutdown();
    expect(state().phase).toBe('off');
  });
});

describe('guarded transitions', () => {
  it('ignores completeBoot unless actually booting', () => {
    state().completeBoot();
    expect(state().phase).toBe('off');
  });

  it('ignores completeShutdown unless actually shutting down', () => {
    state().powerOn();
    state().completeShutdown();
    expect(state().phase).toBe('booting');
  });

  it('skips boot straight to welcome', () => {
    state().powerOn();
    state().skipBoot();
    expect(state().phase).toBe('welcome');
  });

  it('does not let skipBoot drag a running desktop back to welcome', () => {
    state().powerOn();
    state().completeBoot();
    state().enterDesktop('guest');

    state().skipBoot();
    expect(state().phase).toBe('desktop');
  });
});

describe('entry paths', () => {
  it('switches audience in place, without queueing a window over what is open', () => {
    state().powerOn();
    state().completeBoot();
    state().enterDesktop('guest');
    state().consumePendingApp();

    state().setSession('recruiter');

    expect(state().session).toBe('recruiter');
    expect(state().phase).toBe('desktop');
    // Entering AS a recruiter opens Recruiter Mode; correcting yourself to one
    // must not, or the fix is more disruptive than the mistake.
    expect(state().pendingAppId).toBeNull();
  });

  it('queues Recruiter Mode when entered by that route', () => {
    state().enterDesktop('recruiter');
    expect(state().pendingAppId).toBe('recruiter');
  });

  it('does not queue an app for an ordinary guest', () => {
    state().enterDesktop('guest');
    expect(state().pendingAppId).toBeNull();
  });

  it('queues a deep-linked app', () => {
    state().enterDesktop('guest', { appId: 'hotel-734' });
    expect(state().pendingAppId).toBe('hotel-734');
  });

  it('hands the pending app over exactly once', () => {
    state().enterDesktop('recruiter');

    expect(state().consumePendingApp()).toBe('recruiter');
    expect(state().consumePendingApp()).toBeNull();
  });
});

describe('boot sequence budget', () => {
  it('stays within the 2.5 second budget', () => {
    expect(BOOT_BUDGET_MS).toBeLessThanOrEqual(2500);
  });

  it('shows every line before the sequence ends', () => {
    for (const line of bootLines) {
      expect(line.at).toBeLessThan(BOOT_BUDGET_MS);
    }
  });

  it('reveals lines in order', () => {
    const timings = bootLines.map((line) => line.at);
    expect(timings).toEqual([...timings].sort((a, b) => a - b));
  });

  it('makes the quick boot substantially shorter', () => {
    expect(QUICK_BOOT_BUDGET_MS).toBeLessThan(BOOT_BUDGET_MS / 2);
  });
});
