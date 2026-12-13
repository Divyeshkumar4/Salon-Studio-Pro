import { CalendarCheck, Scissors, Wallet, Users, UserCheck } from 'lucide-react';

/**
 * Canonical 5 destinations (IA v2 — ADR-0010, REDESIGN-IA-V2.md §2).
 * Single source of truth for Sidebar, MobileBottomNav, CommandPalette,
 * Breadcrumb, and keyboard shortcuts 1–5.
 */
export const DESTINATIONS = [
  {
    id: 'today',
    label: 'Today',
    shortcut: '1',
    icon: CalendarCheck,
    hint: 'Billing, appointments, reports and day close',
    absorbs: ['today', 'overview', 'daily'],
  },
  {
    id: 'menu',
    label: 'Menu',
    shortcut: '2',
    icon: Scissors,
    hint: 'Service prices, margins, combos & rate card',
    absorbs: ['menu', 'services', 'menucard', 'formulas', 'tools'],
  },
  {
    id: 'money',
    label: 'Money',
    shortcut: '3',
    icon: Wallet,
    hint: 'Monthly P&L, profit planner, overheads & stock',
    absorbs: ['money', 'planner', 'expenses', 'products'],
  },
  {
    id: 'clients',
    label: 'Clients',
    shortcut: '4',
    icon: Users,
    hint: 'Client directory, memberships, packages, gift cards & follow-ups',
    absorbs: ['clients', 'grow'],
  },
  {
    id: 'team',
    label: 'Team',
    shortcut: '5',
    icon: UserCheck,
    hint: 'Stylist scorecards, pay structures, attendance & payouts',
    absorbs: ['team', 'staff'],
  },
];

const LEGACY_TO_ROUTE = {
  today: { destination: 'today', subTab: 'bill' },
  overview: { destination: 'today', subTab: 'overview' },
  daily: { destination: 'today', subTab: 'bill' },
  menu: { destination: 'menu', subTab: 'services' },
  services: { destination: 'menu', subTab: 'services' },
  tools: { destination: 'menu', subTab: 'tools' },
  menucard: { destination: 'menu', subTab: 'ratecard' },
  formulas: { destination: 'menu', subTab: 'how' },
  money: { destination: 'money', subTab: 'pnl' },
  planner: { destination: 'money', subTab: 'planner' },
  expenses: { destination: 'money', subTab: 'expenses' },
  products: { destination: 'money', subTab: 'stock' },
  clients: { destination: 'clients', subTab: 'directory' },
  grow: { destination: 'clients', subTab: 'memberships' },
  team: { destination: 'team', subTab: 'scorecards' },
  staff: { destination: 'team', subTab: 'payroll' },
};

export function resolveDestination(tabId) {
  return LEGACY_TO_ROUTE[tabId]?.destination || 'today';
}

export function resolveRoute(tabId) {
  return LEGACY_TO_ROUTE[tabId] || { destination: 'today', subTab: 'bill' };
}

export function getDestinationMeta(destId) {
  return DESTINATIONS.find((d) => d.id === destId) || DESTINATIONS[0];
}
