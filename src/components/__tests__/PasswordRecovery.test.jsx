// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../../App.jsx';
import { loadCloudSalonData, saveCloudSalonData } from '../../services/dataAccess.js';

const auth = vi.hoisted(() => ({ subscriber: null, updateUser: vi.fn(), signOut: vi.fn() }));
const session = { user: { id: 'test-owner', email: 'owner@example.invalid' } };
vi.mock('../../utils/supabaseClient.js', () => ({
  isSupabaseConfigured: true,
  supabase: { auth: {
    getSession: async () => ({ data: { session } }),
    onAuthStateChange: (cb) => {
      auth.subscriber = cb;
      return { data: { subscription: { unsubscribe() {} } } };
    },
    updateUser: auth.updateUser,
    signOut: auth.signOut,
  } },
}));
vi.mock('../../services/dataAccess.js', async (original) => ({
  ...(await original()), loadCloudSalonData: vi.fn(), saveCloudSalonData: vi.fn(),
}));
const tick = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, '', '/?reset-password=1');
  vi.useFakeTimers();
  vi.clearAllMocks();
  loadCloudSalonData.mockResolvedValue(null);
  saveCloudSalonData.mockResolvedValue(true);
});
afterEach(() => { cleanup(); vi.useRealTimers(); history.replaceState(null, '', '/'); });

it('requires a verified recovery session, preserves it through reload, and resumes sync after the new password succeeds', async () => {
  const page = render(<App />);
  await tick(3000);
  expect(loadCloudSalonData).not.toHaveBeenCalled();
  expect(screen.queryByLabelText(/^New password\s*\*?$/)).toBeNull();
  act(() => auth.subscriber('PASSWORD_RECOVERY', session));
  expect(screen.getByLabelText(/^New password\s*\*?$/)).toBeTruthy();
  act(() => auth.subscriber('TOKEN_REFRESHED', session));
  page.unmount();
  render(<App />);
  await tick(3000);
  expect(screen.getByLabelText(/^New password\s*\*?$/)).toBeTruthy();
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText(/^New password\s*\*?$/), { target: { value: 'new-test-password' } });
  fireEvent.change(screen.getByLabelText(/^Confirm new password\s*\*?$/), { target: { value: 'different-test-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));
  expect(auth.updateUser).not.toHaveBeenCalled();
  expect(screen.getByText('The passwords must match.')).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/^Confirm new password\s*\*?$/), { target: { value: 'new-test-password' } });
  auth.updateUser.mockResolvedValueOnce({ error: new Error('Choose a different password.') })
    .mockResolvedValueOnce({ data: { user: session.user }, error: null });
  fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));
  await tick();
  expect(screen.getByText('Choose a different password.')).toBeTruthy();
  expect(loadCloudSalonData).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));
  await tick();
  expect(auth.updateUser).toHaveBeenLastCalledWith({ password: 'new-test-password' });
  expect(screen.queryByLabelText(/^New password\s*\*?$/)).toBeNull();
  expect(loadCloudSalonData).toHaveBeenCalledWith('test-owner');
  expect(location.search).not.toContain('reset-password');
});

it('cancels a verified reset by ending that recovery session and keeps it from uploading', async () => {
  render(<App />);
  await tick();
  act(() => auth.subscriber('PASSWORD_RECOVERY', session));
  auth.signOut.mockImplementation(async () => {
    auth.subscriber('SIGNED_OUT', null);
    return { error: null };
  });
  fireEvent.click(screen.getByRole('button', { name: 'Cancel password reset' }));
  await tick(3000);
  expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  expect(auth.updateUser).not.toHaveBeenCalled();
  expect(saveCloudSalonData).not.toHaveBeenCalled();
  expect(screen.queryByLabelText(/^New password\s*\*?$/)).toBeNull();
});
