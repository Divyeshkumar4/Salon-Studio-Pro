// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../App';
import { defaultSalonData } from '../../data/defaultSalonData';
import { STORAGE_KEY, LAST_GOOD_KEY, IMPORT_UNDO_KEY, OUTBOX_KEY, loadOutbox, saveLastGoodSnapshot, writeImportUndoSnapshot } from '../../services/dataAccess';
import BackupModal from '../modals/BackupModal';
import SettingsModal from '../modals/SettingsModal';
import CommandPalette from '../CommandPalette';
import Navbar from '../Navbar';
import MenuCardTab from '../MenuCardTab';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('Recovery under storage pressure', () => {
  function refuseWritesTo(key) {
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (slot, value) {
      if (slot === key) throw new DOMException('Storage is full', 'QuotaExceededError');
      original.call(this, slot, value);
    });
  }

  it('does not claim autosave is active after a storage failure', () => {
    render(<BackupModal isOpen storageFull salonData={defaultSalonData} />);
    expect(screen.queryByText('Automatic device storage is active')).toBeNull();
    expect(screen.getByText('Device save failed')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Download JSON' })).toBeTruthy();
  });

  it('keeps the active salon when factory reset cannot save the recovery copy', () => {
    const reset = vi.fn();
    render(<BackupModal isOpen salonData={defaultSalonData} onResetDefaults={reset} />);
    refuseWritesTo(LAST_GOOD_KEY);
    fireEvent.click(screen.getByRole('button', { name: /Factory Reset/ }));
    fireEvent.change(screen.getByPlaceholderText('RESET'), { target: { value: 'RESET' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset Everything' }));
    expect(reset).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/recovery copy/i);
  });

  it('keeps the active salon when a snapshot restore cannot preserve it', () => {
    const restore = vi.fn();
    saveLastGoodSnapshot(localStorage, { services: [], sales: [] });
    render(<BackupModal isOpen salonData={defaultSalonData} onRestoreData={restore} />);
    refuseWritesTo(LAST_GOOD_KEY);
    fireEvent.click(screen.getByRole('button', { name: 'Recover Snapshot' }));
    const confirm = screen.getByRole('dialog', { name: 'Recover previous local snapshot?' });
    fireEvent.click(within(confirm).getByRole('button', { name: 'Recover Snapshot' }));
    expect(restore).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/recovery copy/i);
  });

  it.each([IMPORT_UNDO_KEY, LAST_GOOD_KEY])('keeps both old recovery slots and blocks import if %s is full', async (key) => {
    const restore = vi.fn();
    writeImportUndoSnapshot(localStorage, { services: [], sales: [] });
    const previous = [IMPORT_UNDO_KEY, LAST_GOOD_KEY].map(slot => localStorage.getItem(slot));
    const { container } = render(<BackupModal isOpen salonData={defaultSalonData} onRestoreData={restore} />);
    refuseWritesTo(key);
    const file = new File([JSON.stringify({ ...defaultSalonData, services: [] })], 'backup.json', { type: 'application/json' });
    fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [file] } });
    fireEvent.click(await screen.findByRole('button', { name: 'Restore Backup' }));
    expect(restore).not.toHaveBeenCalled();
    expect([IMPORT_UNDO_KEY, LAST_GOOD_KEY].map(slot => localStorage.getItem(slot))).toEqual(previous);
    expect(screen.getByRole('alert').textContent).toMatch(/recovery copy/i);
  });
});

describe('Workspace keyboard and settings workflows', () => {
  it('keeps ordinary shortcuts inactive on the landing page and opens demo search without saving records', async () => {
    render(<App />);
    expect(screen.getByRole('link', { name: 'Explore demo' }).hash).toBe('#demo');
    fireEvent.keyDown(window, { key: '?' });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(await screen.findByRole('dialog', { name: 'Command Search' })).toBeTruthy();
    expect(window.location.hash).toBe('#demo');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('keeps the active dialog focused when the owner presses the search shortcut', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Explore demo' }));
    await screen.findByRole('complementary', { name: 'Sample data' });
    fireEvent.keyDown(window, { key: '?' });
    await screen.findByRole('heading', { name: /Keyboard shortcuts/i });
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.queryByRole('dialog', { name: 'Command Search' })).toBeNull();
  });

  it('respects the focused search control when Enter is used', () => {
    const onSelect = vi.fn();
    render(<CommandPalette open onClose={() => {}} tabs={[{ id: 'today', label: 'Today', onSelect }]} />);
    const close = screen.getByRole('button', { name: 'Close search' });
    close.focus();
    fireEvent.keyDown(close, { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('moves focus inside the studio menu so Escape works immediately', () => {
    const toggle = vi.fn();
    render(<Navbar mobileMenuOpen onToggleMobileMenu={toggle} />);
    const menu = screen.getByRole('dialog', { name: 'Studio menu' });
    expect(menu.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(toggle).toHaveBeenCalledWith(false);
  });

  it('preserves cleared identity fields and a salon with zero wash stations', () => {
    const save = vi.fn();
    const data = {
      ...defaultSalonData,
      salonInfo: { ...defaultSalonData.salonInfo, stylistName: '', tagline: '' },
      capacity: { ...defaultSalonData.capacity, washStations: 0 },
    };
    render(<SettingsModal isOpen salonData={data} onSaveSettings={save} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save Settings' }));
    expect(save).toHaveBeenCalledWith(expect.objectContaining({
      salonInfo: expect.objectContaining({ stylistName: '', tagline: '' }),
      capacity: expect.objectContaining({ washStations: 0 }),
    }));
  });

  it('omits cleared owner and tagline fields from the printed customer menu', () => {
    const data = { ...defaultSalonData, salonInfo: { ...defaultSalonData.salonInfo, stylistName: '', tagline: '' } };
    const { container } = render(<MenuCardTab salonData={data} />);
    expect(container.textContent).not.toMatch(/Lead Stylist|Styled with passion, crafted with care/i);
    fireEvent.click(screen.getByRole('tab', { name: 'Hair Length Matrix' }));
    expect(container.textContent).not.toMatch(/Lead Stylist/);
  });
});

describe('Account-specific sync warnings', () => {
  it.each([SettingsModal, BackupModal])('dismisses only the signed-in account’s failed uploads', (Modal) => {
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(['alice', 'bob'].map(id => ({
      opId: id, userId: id, table: 'user_salons', deadLetter: true, retries: 12,
    }))));
    render(<Modal isOpen salonData={defaultSalonData} currentUser={{ id: 'alice' }} />);
    expect(screen.getByRole('alert').textContent).toMatch(/1 offline sync change/);
    fireEvent.click(screen.getByRole('button', { name: /Dismiss/ }));
    expect(loadOutbox(localStorage).map(op => op.userId)).toEqual(['bob']);
    expect(screen.queryByRole('button', { name: /Dismiss/ })).toBeNull();
  });
});
