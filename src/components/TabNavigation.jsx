import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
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
} from 'lucide-react';

export default function TabNavigation({
  activeTab,
  setActiveTab,
  lossCount = 0,
  userMode = 'simple',
}) {
  const isSimple = userMode === 'simple';
  const navRef = useRef(null);

  const [scrollLeft, setScrollLeft] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [visibleRatio, setVisibleRatio] = useState(1);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Active Tab Sliding Indicator metrics
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  // Salon-floor cadence order (most-touched first):
  // 1. Live Menu (every customer, every day) → 2. Rate Card (daily desk
  // printout) → 3. Combos & Deals (weekly/festive upsells) → 4. Stylists &
  // Wages (weekly attention: attendance, commissions; payroll at ~₹1,00,000/mo
  // is the salon's single biggest cost line, larger than overheads ~₹90,400)
  // → 5. Shop Bills (fixed rent/power, reviewed month-start) → 6. Pricing
  // Logic (rare training/reference read).
  const simpleTabs = useMemo(() => [
    {
      id: 'overview',
      label: 'Live Menu & Pricing',
      shortLabel: 'Live Menu',
      icon: LayoutDashboard,
      badge: lossCount > 0 ? `${lossCount} to Fix` : null,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse',
    },
    {
      id: 'menucard',
      label: 'Print Rate Card',
      shortLabel: 'Rate Card',
      icon: Printer,
      badge: 'Client Ready',
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    {
      id: 'tools',
      label: 'Combo Deals & Lengths',
      shortLabel: 'Combos & Deals',
      icon: Sparkles,
      badge: null,
    },
    {
      id: 'staff',
      label: 'Stylists & Wages',
      shortLabel: 'Stylists',
      icon: Users,
      badge: null,
    },
    {
      id: 'expenses',
      label: 'Shop Bills (Rent & Power)',
      shortLabel: 'Shop Bills',
      icon: Building2,
      badge: null,
    },
    {
      id: 'formulas',
      label: 'How Pricing Works',
      shortLabel: 'Pricing Logic',
      icon: Calculator,
      badge: null,
    },
  ], [lossCount]);

  // Consulting-pipeline order — mirrors how a salon profitability engagement
  // runs end-to-end: DIAGNOSE (Dashboard: portfolio health) → FIX (Services:
  // repair loss-makers) → GROW (Specialist Tools: combos, targets) → PUBLISH
  // (Rate Card: customer-facing menu) → PROVE (Formulas: math audit) →
  // INPUTS (Overheads → Staff → Chemicals, kept in TDABC chain order exactly
  // as the Formulas tab teaches it). Daily-work tabs sit first so every tab
  // after Specialist Tools is reachable within one short scroll.
  const proTabs = useMemo(() => [
    {
      id: 'overview',
      label: 'Dashboard & Capacity',
      shortLabel: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'services',
      label: 'Service Pricing Matrix',
      shortLabel: 'Services Matrix',
      icon: Tag,
      badge: lossCount > 0 ? `${lossCount} Loss` : null,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse',
    },
    {
      id: 'tools',
      label: 'Specialist Tools',
      shortLabel: 'Specialist Tools',
      icon: Sparkles,
      badge: 'Combos',
      badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    },
    {
      id: 'menucard',
      label: 'Menu Card & Audit',
      shortLabel: 'Rate Card & Audit',
      icon: Printer,
      badge: 'Print / PDF',
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    {
      id: 'formulas',
      label: 'Math & Formulas',
      shortLabel: 'Math Proof',
      icon: Calculator,
      badge: null,
    },
    {
      id: 'expenses',
      label: 'Salon Overheads',
      shortLabel: 'Overheads',
      icon: Building2,
      badge: null,
    },
    {
      id: 'staff',
      label: 'Staff & Payroll',
      shortLabel: 'Staff & Payroll',
      icon: Users,
      badge: null,
    },
    {
      id: 'products',
      label: 'Chemicals & Consumables',
      shortLabel: 'Chemicals',
      icon: FlaskConical,
      badge: null,
    },
  ], [lossCount]);

  const tabs = isSimple ? simpleTabs : proTabs;

  // Synchronize exact scroll metrics with equality bail-outs
  const syncScrollState = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const current = Math.max(0, el.scrollLeft);
    const totalMax = Math.max(0, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 1;
    setScrollLeft((prev) => (Math.abs(prev - current) > 1 ? current : prev));
    setMaxScroll((prev) => (Math.abs(prev - totalMax) > 1 ? totalMax : prev));
    setVisibleRatio((prev) => (Math.abs(prev - ratio) > 0.01 ? ratio : prev));
    setCanScrollLeft((prev) => (prev !== (current > 4) ? current > 4 : prev));
    setCanScrollRight((prev) => {
      const nextCanRight = totalMax > 4 && current < totalMax - 4;
      return prev !== nextCanRight ? nextCanRight : prev;
    });
  }, []);

  // Coarse pointers (phones/tablets) and reduced-motion users get instant
  // jumps instead of animated scrolls: a programmatic smooth scroll fighting
  // an active finger drag can stall scrolling on budget GPUs until reload.
  const instantScrollPreferred = useCallback(() => {
    try {
      if (typeof window === 'undefined' || !window.matchMedia) return false;
      return (
        window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (e) {
      return false;
    }
  }, []);

  // Scroll a tab button into the center of the visible strip
  const scrollTabIntoView = useCallback((tabId, behavior = 'smooth') => {
    const el = navRef.current;
    if (!el) return;
    const btn = el.querySelector(`[data-tab-id="${tabId}"]`);
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior, inline: 'center', block: 'nearest' });
    }
  }, []);

  // One tap on a tab: activate it AND bring it into view (fixes tabs
  // hidden after Specialist Tools feeling "stuck" off-screen)
  const handleSelectTab = useCallback((tabId) => {
    setActiveTab(tabId);
    const behavior = instantScrollPreferred() ? 'auto' : 'smooth';
    requestAnimationFrame(() => scrollTabIntoView(tabId, behavior));
  }, [setActiveTab, scrollTabIntoView, instantScrollPreferred]);

  // Visible arrow buttons: page the strip by ~70% of its width
  const scrollStripBy = useCallback((direction = 1) => {
    const el = navRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(200, el.clientWidth * 0.7), behavior: instantScrollPreferred() ? 'auto' : 'smooth' });
  }, [instantScrollPreferred]);

  // Update sliding indicator pill behind active tab with equality bail-out
  const updateIndicator = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const activeBtn = el.querySelector(`[data-tab-id="${activeTab}"]`);
    if (activeBtn) {
      const left = activeBtn.offsetLeft;
      const width = activeBtn.offsetWidth;
      setIndicator((prev) => {
        if (prev.left === left && prev.width === width && prev.opacity === 1) {
          return prev;
        }
        return { left, width, opacity: 1 };
      });
    } else {
      setIndicator((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
    }
  }, [activeTab]);

  // Handle font loading and initial DOM settle
  useEffect(() => {
    updateIndicator();
    syncScrollState();

    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        updateIndicator();
        syncScrollState();
      });
    }
  }, [updateIndicator, syncScrollState, userMode]);

  // Center active tab smoothly whenever activeTab changes
  useEffect(() => {
    updateIndicator();
    const el = navRef.current;
    if (!el) return;
    const activeBtn = el.querySelector(`[data-tab-id="${activeTab}"]`);
    if (activeBtn) {
      const targetScroll = activeBtn.offsetLeft - (el.clientWidth / 2) + (activeBtn.offsetWidth / 2);
      el.scrollTo({
        left: Math.max(0, targetScroll),
        behavior: instantScrollPreferred() ? 'auto' : 'smooth',
      });
    }

    const rAfId = requestAnimationFrame(() => {
      updateIndicator();
      syncScrollState();
    });
    const timerId = setTimeout(() => {
      updateIndicator();
      syncScrollState();
    }, 250);

    return () => {
      cancelAnimationFrame(rAfId);
      clearTimeout(timerId);
    };
  }, [activeTab, updateIndicator, syncScrollState, userMode, instantScrollPreferred]);

  // Horizontal mouse wheel scrolling over tab strip
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      const totalMax = el.scrollWidth - el.clientWidth;
      if (totalMax <= 2) return;

      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const atStart = el.scrollLeft <= 1 && e.deltaY < 0;
        const atEnd = el.scrollLeft >= totalMax - 1 && e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          el.scrollLeft += e.deltaY * 0.85;
          syncScrollState();
        }
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [syncScrollState]);

  // ResizeObserver to keep scroll states and sliding indicator synced with container reflows
  useEffect(() => {
    syncScrollState();
    updateIndicator();

    const handleResize = () => {
      syncScrollState();
      updateIndicator();
    };

    window.addEventListener('resize', handleResize, { passive: true });

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && navRef.current) {
      ro = new ResizeObserver(() => {
        syncScrollState();
        updateIndicator();
      });
      ro.observe(navRef.current);
      if (navRef.current.parentElement) {
        ro.observe(navRef.current.parentElement);
      }
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
    };
  }, [syncScrollState, updateIndicator, tabs]);

  // Keyboard navigation for tab buttons (every keypress also scrolls
  // the newly focused tab into view so keyboard users never lose it)
  const handleTabKeyDown = (e, index) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIdx = (index + 1) % tabs.length;
      handleSelectTab(tabs[nextIdx].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIdx = (index - 1 + tabs.length) % tabs.length;
      handleSelectTab(tabs[prevIdx].id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelectTab(tabs[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelectTab(tabs[tabs.length - 1].id);
    }
  };

  // Slim proportional progress metrics (thin hairline, not a bulky slider)
  const hasOverflow = maxScroll > 4;
  const scrollRatio = hasOverflow ? Math.min(1, Math.max(0, scrollLeft / maxScroll)) : 0;
  const visiblePct = Math.max(12, Math.min(100, visibleRatio * 100));
  const progressLeftPct = hasOverflow ? scrollRatio * (100 - visiblePct) : 0;

  return (
    <div
      style={{ backgroundColor: '#060b16' }}
      className="relative bg-[#060b16] md:bg-[#060b16]/95 border-b border-white/[0.06] sticky top-[calc(56px+env(safe-area-inset-top,0px))] sm:top-20 z-30 md:backdrop-blur-xl no-print transition-all shadow-lg shadow-black/40 select-none overflow-visible"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center h-13 sm:h-14 py-1 gap-1">
          {/* Visible "scroll back" control — appears only when tabs overflow left */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollStripBy(-1)}
              className="shrink-0 p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 hover:border-indigo-500/50 text-slate-300 hover:text-white transition active:scale-95 min-h-[36px] min-w-[36px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-indigo-400 z-30"
              aria-label="Scroll workspaces left"
              title="See previous workspaces"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div className="relative flex-1 min-w-0 flex items-center overflow-hidden">

            {/* Left edge fade — hints more tabs to the left */}
            {canScrollLeft && (
              <div className="absolute left-0 top-1 bottom-1 w-8 bg-gradient-to-r from-[#060b16] via-[#060b16]/70 to-transparent pointer-events-none z-20" aria-hidden="true" />
            )}

            {/* Scrollable Tab Container */}
            <nav
              ref={navRef}
              id="salon-workspaces-nav"
              onScroll={syncScrollState}
              className="relative flex items-center gap-1 sm:gap-1.5 overflow-x-auto overflow-y-hidden py-1.5 scrollbar-none touch-scroll w-full select-none scroll-smooth"
              aria-label="Salon Workspaces"
              role="tablist"
              aria-orientation="horizontal"
            >
              {/* Animated Sliding Highlight Pill (Out-of-flow, does not interfere with flex gap) */}
              <div
                style={{
                  transform: `translateX(${indicator.left}px)`,
                  width: `${indicator.width}px`,
                  opacity: indicator.opacity,
                  transition: 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), width 320ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease',
                }}
                className="absolute top-1.5 bottom-1.5 rounded-lg pointer-events-none z-0 bg-indigo-500/25 border border-indigo-400/50 shadow-sm shadow-indigo-950/50"
              />

              {/* Tab Buttons */}
              {tabs.map((tab, idx) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    type="button"
                    key={tab.id}
                    data-tab-id={tab.id}
                    id={`tab-${tab.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={0}
                    onClick={() => handleSelectTab(tab.id)}
                    onFocus={() => scrollTabIntoView(tab.id, instantScrollPreferred() ? 'auto' : 'smooth')}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    title={tab.label}
                    className={`btn-press relative z-20 flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[48px] sm:min-h-[44px] scroll-mx-6 focus-visible:outline-2 focus-visible:outline-indigo-400 focus-visible:outline-offset-1 ${
                      isActive
                        ? 'text-white font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06] font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-all duration-200 ${
                        isActive
                          ? 'text-indigo-200 scale-110'
                          : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    />
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                    {tab.badge && (
                      <span
                        className={`ml-1 px-1.5 py-0.2 rounded-full text-[9px] sm:text-[10px] font-black border shrink-0 ${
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

            {/* Right edge fade — hints more tabs to the right */}
            {canScrollRight && (
              <div className="absolute right-0 top-1 bottom-1 w-8 bg-gradient-to-l from-[#060b16] via-[#060b16]/70 to-transparent pointer-events-none z-20" aria-hidden="true" />
            )}
          </div>

          {/* Visible "scroll forward" control — appears only when tabs overflow right */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollStripBy(1)}
              className="shrink-0 p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 hover:border-indigo-500/50 text-slate-300 hover:text-white transition active:scale-95 min-h-[36px] min-w-[36px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-indigo-400 z-30"
              aria-label="Scroll workspaces right to see more"
              title="See more workspaces"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>
      {/* Slim scroll-progress hairline — quiet position cue, replaces the bulky slider */}
      {hasOverflow && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/[0.06]" aria-hidden="true">
          <div
            className="h-full bg-indigo-400/80 rounded-full transition-all duration-150"
            style={{ width: `${visiblePct}%`, marginLeft: `${progressLeftPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
