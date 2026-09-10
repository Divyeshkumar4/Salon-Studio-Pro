import React, { useRef, useEffect } from 'react';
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
  const navRef = useRef(null);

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

  // Auto-scroll active tab into view on mobile
  const handleTabClick = (tabId, e) => {
    setActiveTab(tabId);
    if (e?.currentTarget && navRef.current) {
      const container = navRef.current;
      const target = e.currentTarget;
      const targetLeft = target.offsetLeft;
      const targetWidth = target.offsetWidth;
      const containerWidth = container.offsetWidth;
      container.scrollTo({
        left: targetLeft - containerWidth / 2 + targetWidth / 2,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="bg-[#060911]/90 border-b border-white/[0.08] sticky top-[60px] sm:top-20 z-30 backdrop-blur-xl no-print transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <nav
          ref={navRef}
          className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 sm:py-2.5 scrollbar-none touch-scroll"
          aria-label="Tabs"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={(e) => handleTabClick(tab.id, e)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 min-h-[40px] sm:min-h-[44px] shrink-0 active:scale-95 ${
                  isActive
                    ? isSimple
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-950/40 scale-[1.01]'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-950/40 scale-[1.01]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent hover:border-white/[0.06]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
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
                    className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${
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
