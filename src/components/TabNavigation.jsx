import React from 'react';
import {
  LayoutDashboard,
  Tag,
  Building2,
  Users,
  FlaskConical,
  Calculator,
  Printer,
  Sparkles,
} from 'lucide-react';

export default function TabNavigation({ activeTab, setActiveTab, lossCount = 0, userMode = 'simple' }) {
  const isSimple = userMode === 'simple';

  const simpleTabs = [
    {
      id: 'overview',
      label: '🌿 Live Menu & Pricing',
      icon: LayoutDashboard,
      badge: lossCount > 0 ? `${lossCount} to Fix` : null,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse',
    },
    {
      id: 'menucard',
      label: '📄 Print Rate Card',
      icon: Printer,
      badge: 'Client Ready',
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    {
      id: 'tools',
      label: '✨ Combo Deals & Lengths',
      icon: Sparkles,
      badge: null,
    },
    {
      id: 'expenses',
      label: '💡 Shop Bills (Rent & Power)',
      icon: Building2,
      badge: null,
    },
    {
      id: 'staff',
      label: '✂️ Stylists & Wages',
      icon: Users,
      badge: null,
    },
    {
      id: 'formulas',
      label: '❓ How Pricing Works',
      icon: Calculator,
      badge: null,
    },
  ];

  const proTabs = [
    {
      id: 'overview',
      label: 'Dashboard & Capacity',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'services',
      label: 'Service Pricing Matrix',
      icon: Tag,
      badge: lossCount > 0 ? `${lossCount} Loss` : null,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse',
    },
    {
      id: 'expenses',
      label: 'Salon Overheads',
      icon: Building2,
      badge: null,
    },
    {
      id: 'staff',
      label: 'Staff & Payroll',
      icon: Users,
      badge: null,
    },
    {
      id: 'products',
      label: 'Chemicals & Consumables',
      icon: FlaskConical,
      badge: null,
    },
    {
      id: 'tools',
      label: 'Specialist Tools',
      icon: Sparkles,
      badge: 'Combos & Offers',
      badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    },
    {
      id: 'formulas',
      label: 'Math & Formulas',
      icon: Calculator,
      badge: null,
    },
    {
      id: 'menucard',
      label: 'Menu Card & Audit',
      icon: Printer,
      badge: 'PDF / CSV',
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
  ];

  const tabs = isSimple ? simpleTabs : proTabs;

  return (
    <div className="bg-[#060911]/85 border-b border-white/[0.08] sticky top-16 sm:top-20 z-30 backdrop-blur-xl no-print transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-1.5 sm:space-x-2 overflow-x-auto py-2.5 scrollbar-none" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? isSimple
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-950/40 scale-[1.02]'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-950/40 scale-[1.02]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent hover:border-white/[0.06]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive
                      ? isSimple
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                      : 'text-slate-500'
                  }`}
                />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                      tab.badgeColor || 'bg-slate-800 text-slate-300 border-white/[0.08]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
