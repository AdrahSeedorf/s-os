import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getProfile } from '@/lib/content';
import { resetSystemStore, useSystemStore } from '@/stores/systemStore';
import { WelcomeScreen } from './WelcomeScreen';

beforeEach(() => {
  resetSystemStore();
  render(<WelcomeScreen />);
});

describe('WelcomeScreen', () => {
  it('says whose site this is', () => {
    expect(
      screen.getByRole('heading', { level: 1, name: getProfile().displayName }),
    ).toBeInTheDocument();
  });

  it('never asks for a username or password', () => {
    expect(document.querySelector('input, form')).toBeNull();
    expect(screen.queryByRole('button', { name: /sign in/i })).toBeNull();
  });

  it('puts both choices before the system controls for keyboard users', async () => {
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /here to hire/i })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /look around/i })).toHaveFocus();
  });

  it('takes someone hiring straight to Recruiter Mode', async () => {
    await userEvent.click(screen.getByRole('button', { name: /here to hire/i }));

    const state = useSystemStore.getState();
    expect(state.phase).toBe('desktop');
    expect(state.session).toBe('recruiter');
    expect(state.pendingAppId).toBe('recruiter');
  });

  it('takes someone looking around to the desktop with nothing opened', async () => {
    await userEvent.click(screen.getByRole('button', { name: /look around/i }));

    const state = useSystemStore.getState();
    expect(state.phase).toBe('desktop');
    expect(state.session).toBe('guest');
    expect(state.pendingAppId).toBeNull();
  });
});
