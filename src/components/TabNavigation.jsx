import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Tag,
  Building2,
  Users,
  FlaskConical,
  Calculator,
  Printer,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';

export default function TabNavigation({ activeTab, setActiveTab, lossCount = 0, userMode = 'simple' }) {
  const isSimple = userMode === 'simple';
  const navRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0); // 0 to 100
  const [isOverflowing, setIsOverflowing] = useState(false);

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
  const scrollRafRef = useRef(null);

  // Check scroll positions & progress throttled with requestAnimationFrame
  const updateScrollStatus = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const el = navRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      const hasOverflow = maxScroll > 8;

      setIsOverflowing((prev) => (prev !== hasOverflow ? hasOverflow : prev));

      if (hasOverflow) {
        const canLeft = el.scrollLeft > 5;
        const canRight = el.scrollLeft < maxScroll - 5;
        const progress = Math.round(Math.min(100, Math.max(0, (el.scrollLeft / maxScroll) * 100)));

        setCanScrollLeft((prev) => (prev !== canLeft ? canLeft : prev));
        setCanScrollRight((prev) => (prev !== canRight ? canRight : prev));
        setScrollProgress((prev) => (Math.abs(prev - progress) >= 2 ? progress : prev));
      } else {
        setCanScrollLeft(false);
        setCanScrollRight(false);
        setScrollProgress(0);
      }
    });
  }, []);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    updateScrollStatus();
    el.addEventListener('scroll', updateScrollStatus, { passive: true });
    window.addEventListener('resize', updateScrollStatus, { passive: true });

    // Smooth horizontal translation for mouse wheel users with passive listener
    const handleWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
      el.removeEventListener('scroll', updateScrollStatus);
      el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', updateScrollStatus);
    };
  }, [updateScrollStatus, tabs]);

  // Center active tab ONLY when activeTab changes and is outside visible boundary
  useEffect(() => {
    if (!navRef.current) return;
    const container = navRef.current;
    const activeEl = container.querySelector(`[data-tab-id="${activeTab}"]`);
    if (activeEl) {
      const targetLeft = activeEl.offsetLeft;
      const targetWidth = activeEl.offsetWidth;
      const containerWidth = container.offsetWidth;
      const scrollLeft = container.scrollLeft;

      // Only scroll if active tab is obscured or outside comfortable reading zone
      const isPartiallyHidden =
        targetLeft < scrollLeft + 30 ||
        targetLeft + targetWidth > scrollLeft + containerWidth - 30;

      if (isPartiallyHidden) {
        container.scrollTo({
          left: Math.max(0, targetLeft - containerWidth / 2 + targetWidth / 2),
          behavior: 'smooth',
        });
      }
    }
  }, [activeTab]);

  const scrollByAmount = (amount) => {
    if (!navRef.current) return;
    navRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const handleSliderChange = (e) => {
    const el = navRef.current;
    if (!el) return;
    const newProgress = Number(e.target.value);
    setScrollProgress(newProgress);
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollLeft = (newProgress / 100) * maxScroll;
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
  };

  return (
    <div className="bg-[#070a12]/95 border-b border-slate-800/80 sticky top-[56px] sm:top-20 z-30 backdrop-blur-xl no-print transition-all shadow-md shadow-black/30">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Left Scroll Chevron Button (Inline - Never blocks tabs) */}
          {canScrollLeft && (
            <button
              onClick={() => scrollByAmount(-240)}
              aria-label="Scroll tabs left"
              title="Scroll tabs left"
              className="p-1.5 sm:p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-400 border border-slate-700/80 shadow-md transition shrink-0 active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}

          {/* Navigation Bar */}
          <nav
            ref={navRef}
            className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2 sm:py-2.5 scrollbar-none touch-scroll w-full scroll-smooth"
            aria-label="Tabs"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  data-tab-id={tab.id}
                  onClick={(e) => handleTabClick(tab.id, e)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-150 min-h-[38px] sm:min-h-[42px] shrink-0 active:scale-95 ${
                    isActive
                      ? isSimple
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-950/40 font-black scale-[1.01]'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-950/40 font-black scale-[1.01]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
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
                      className={`ml-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold border shrink-0 ${
                        tab.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Scroll Chevron Button (Inline - Never blocks tabs) */}
          {canScrollRight && (
            <button
              onClick={() => scrollByAmount(240)}
              aria-label="Scroll tabs right to Math, Formulas, Menu Card & Audit"
              title="Scroll tabs right to Math & Formulas, Menu Card & Audit"
              className="p-1.5 sm:p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/40 shadow-md transition shrink-0 active:scale-95 animate-pulse"
            >
              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}
        </div>

        {/* Interactive Navigation Slider & Direct Jump Selector Bar */}
        <div className="pb-1.5 pt-0.5 px-1 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-800/40 mt-0.5">
          {/* Direct Slider Bar */}
          <div className="flex-1 flex items-center gap-2 min-w-[140px]">
            <span className="text-[10px] font-semibold text-slate-500 hidden md:inline select-none shrink-0">
              Seek Tabs:
            </span>
            <div className="relative flex-1 flex items-center group">
              <input
                type="range"
                min="0"
                max="100"
                value={scrollProgress}
                onChange={handleSliderChange}
                disabled={!isOverflowing}
                aria-label="Tab Navigation Scroll Slider"
                className={`w-full h-1.5 rounded-lg appearance-none transition-all focus:outline-none ${
                  isOverflowing
                    ? 'bg-slate-800/90 hover:bg-slate-700/80 cursor-pointer accent-rose-500'
                    : 'bg-slate-800/40 opacity-40 cursor-not-allowed accent-slate-600'
                }`}
                title={isOverflowing ? "Drag slider to quickly reach Specialist Tools, Math & Formulas, Menu Card & Audit" : "All tabs visible on screen"}
              />
            </div>
            <span className={`text-[10px] font-semibold hidden sm:inline select-none shrink-0 ${isOverflowing ? 'text-amber-400/90' : 'text-slate-600'}`}>
              Math & Menu Card →
            </span>
          </div>

          {/* Quick Jump Dropdown & Direct Action Pills */}
          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            {/* Direct Tab Dropdown for 100% Guaranteed Access from Any Device */}
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              className="bg-slate-900 border border-slate-700/90 text-slate-200 text-[10px] sm:text-[11px] font-bold rounded-lg px-2 py-1 cursor-pointer focus:outline-none focus:border-amber-400"
              title="Select any tab directly from list"
              aria-label="Jump directly to any tab"
            >
              <option disabled value="">▼ Jump to Tab</option>
              {tabs.map((t) => (
                <option key={t.id} value={t.id} className="bg-slate-950 text-slate-100">
                  {t.label}
                </option>
              ))}
            </select>

            {/* Quick 1-tap Jump to Math */}
            <button
              onClick={() => setActiveTab('formulas')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition ${
                activeTab === 'formulas'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-black'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
              title="Jump directly to Math & Formulas"
            >
              Math
            </button>

            {/* Quick 1-tap Jump to Menu Card & Audit */}
            <button
              onClick={() => setActiveTab('menucard')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition ${
                activeTab === 'menucard'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-black'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
              title="Jump directly to Customer Menu Card & Cost Audit"
            >
              Menu Card & Audit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
