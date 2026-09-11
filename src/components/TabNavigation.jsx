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
  ChevronDown,
  Compass,
} from 'lucide-react';

export default function TabNavigation({ activeTab, setActiveTab, lossCount = 0, userMode = 'simple' }) {
  const isSimple = userMode === 'simple';
  const navRef = useRef(null);
  const jumpMenuRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isJumpOpen, setIsJumpOpen] = useState(false);

  const simpleTabs = [
    {
      id: 'overview',
      label: '🌿 Live Menu & Pricing',
      shortLabel: 'Live Menu',
      icon: LayoutDashboard,
      badge: lossCount > 0 ? `${lossCount} to Fix` : null,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse',
    },
    {
      id: 'menucard',
      label: '📄 Print Rate Card',
      shortLabel: 'Rate Card',
      icon: Printer,
      badge: 'Client Ready',
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    {
      id: 'tools',
      label: '✨ Combo Deals & Lengths',
      shortLabel: 'Combos & Deals',
      icon: Sparkles,
      badge: null,
    },
    {
      id: 'expenses',
      label: '💡 Shop Bills (Rent & Power)',
      shortLabel: 'Shop Bills',
      icon: Building2,
      badge: null,
    },
    {
      id: 'staff',
      label: '✂️ Stylists & Wages',
      shortLabel: 'Stylists & Wages',
      icon: Users,
      badge: null,
    },
    {
      id: 'formulas',
      label: '❓ How Pricing Works',
      shortLabel: 'How It Works',
      icon: Calculator,
      badge: null,
    },
  ];

  const proTabs = [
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
      id: 'expenses',
      label: 'Salon Overheads',
      shortLabel: 'Overheads',
      icon: Building2,
      badge: null,
    },
    {
      id: 'staff',
      label: 'Staff & Payroll',
      shortLabel: 'Staff Payroll',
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
    {
      id: 'tools',
      label: 'Specialist Tools',
      shortLabel: 'Specialist Tools',
      icon: Sparkles,
      badge: 'Combos',
      badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    },
    {
      id: 'formulas',
      label: 'Math & Formulas',
      shortLabel: 'Math & Formulas',
      icon: Calculator,
      badge: null,
    },
    {
      id: 'menucard',
      label: 'Menu Card & Audit',
      shortLabel: 'Rate Card & Audit',
      icon: Printer,
      badge: 'Print / PDF',
      badgeColor: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
  ];

  const tabs = isSimple ? simpleTabs : proTabs;
  const currentTabIndex = Math.max(0, tabs.findIndex((t) => t.id === activeTab));
  const activeTabObj = tabs[currentTabIndex] || tabs[0];

  // Drag-to-scroll refs
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const scrollRafRef = useRef(null);

  // Update left/right scroll arrow visibility
  const updateScrollStatus = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const el = navRef.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const hasOverflow = maxScroll > 4;

      if (hasOverflow) {
        setCanScrollLeft(el.scrollLeft > 6);
        setCanScrollRight(el.scrollLeft < maxScroll - 6);
      } else {
        setCanScrollLeft(false);
        setCanScrollRight(false);
      }
    });
  }, []);

  // Listen for scroll, resize, and mouse wheel
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    updateScrollStatus();
    const settleTimer = setTimeout(updateScrollStatus, 150);

    el.addEventListener('scroll', updateScrollStatus, { passive: true });
    window.addEventListener('resize', updateScrollStatus, { passive: true });

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        updateScrollStatus();
      });
      ro.observe(el);
      if (el.parentElement) ro.observe(el.parentElement);
    }

    // Smooth horizontal translation for vertical mouse wheel
    const handleWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      clearTimeout(settleTimer);
      if (ro) ro.disconnect();
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
      el.removeEventListener('scroll', updateScrollStatus);
      el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', updateScrollStatus);
    };
  }, [updateScrollStatus, tabs]);

  // Center active tab smoothly whenever activeTab changes
  useEffect(() => {
    if (!navRef.current) return;
    const container = navRef.current;
    const activeEl = container.querySelector(`[data-tab-id="${activeTab}"]`);
    if (activeEl) {
      const targetLeft = activeEl.offsetLeft;
      const targetWidth = activeEl.offsetWidth;
      const containerWidth = container.offsetWidth;

      container.scrollTo({
        left: Math.max(0, targetLeft - containerWidth / 2 + targetWidth / 2),
        behavior: 'smooth',
      });
    }
  }, [activeTab]);

  // Close jump menu on click outside or Escape
  useEffect(() => {
    if (!isJumpOpen) return;

    const handleClickOutside = (e) => {
      if (jumpMenuRef.current && !jumpMenuRef.current.contains(e.target)) {
        setIsJumpOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsJumpOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isJumpOpen]);

  // Pointer drag-to-scroll implementation (100% reliable, never swallows clicks)
  const handlePointerDown = (e) => {
    if (e.button !== 0) return; // Primary mouse button only
    const el = navRef.current;
    if (!el) return;

    isDraggingRef.current = true;
    dragDistanceRef.current = 0;
    startXRef.current = e.pageX;
    scrollLeftStartRef.current = el.scrollLeft;

    const handleWindowPointerMove = (moveEvent) => {
      if (!isDraggingRef.current || !navRef.current) return;
      const deltaX = moveEvent.pageX - startXRef.current;
      dragDistanceRef.current = Math.abs(deltaX);
      navRef.current.scrollLeft = scrollLeftStartRef.current - deltaX;
    };

    const handleWindowPointerUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', handleWindowPointerUp, { passive: true });
    window.addEventListener('pointercancel', handleWindowPointerUp, { passive: true });
  };

  const scrollByAmount = (amount) => {
    if (!navRef.current) return;
    navRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const handleTabClick = (tabId) => {
    // Only switch if this wasn't an intentional drag (> 8px movement)
    if (dragDistanceRef.current > 8) {
      return;
    }
    setActiveTab(tabId);
  };

  const handlePrevTab = () => {
    if (currentTabIndex > 0) {
      setActiveTab(tabs[currentTabIndex - 1].id);
    }
  };

  const handleNextTab = () => {
    if (currentTabIndex < tabs.length - 1) {
      setActiveTab(tabs[currentTabIndex + 1].id);
    }
  };

  return (
    <div className="bg-[#070a12]/95 border-b border-slate-800/80 sticky top-[56px] sm:top-20 z-30 backdrop-blur-xl no-print transition-all shadow-lg shadow-black/40 select-none">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1 sm:gap-3 h-12 sm:h-13">
          {/* Main Tab Carousel Strip */}
          <div className="relative flex-1 min-w-0 flex items-center">
            {/* Left Scroll Chevron Button (Floating with fade) */}
            {canScrollLeft && (
              <div className="absolute left-0 top-0 bottom-0 flex items-center z-20 pr-3 bg-gradient-to-r from-[#070a12] via-[#070a12]/90 to-transparent">
                <button
                  type="button"
                  onClick={() => scrollByAmount(-260)}
                  aria-label="Scroll tabs left"
                  title="Scroll tabs left"
                  className="p-1.5 sm:p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-rose-400 border border-slate-700/80 shadow-lg shadow-black/60 transition shrink-0 active:scale-90 cursor-pointer backdrop-blur-md"
                >
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            )}

            {/* Tab Navigation List */}
            <nav
              ref={navRef}
              onPointerDown={handlePointerDown}
              className="flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto py-1 scrollbar-none touch-scroll w-full cursor-grab active:cursor-grabbing select-none scroll-smooth"
              aria-label="Salon Workspaces"
              role="tablist"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    data-tab-id={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabClick(tab.id)}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap transition-all duration-150 shrink-0 cursor-pointer active:scale-95 ${
                      isActive
                        ? isSimple
                          ? 'bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-md shadow-emerald-950/50 font-black scale-[1.01]'
                          : 'bg-gradient-to-r from-rose-500/20 via-rose-500/15 to-rose-500/20 text-rose-300 border border-rose-500/50 shadow-md shadow-rose-950/50 font-black scale-[1.01]'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/70 border border-transparent font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-colors ${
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
                        className={`ml-1 px-1.5 py-0.2 rounded-full text-[9px] sm:text-[10px] font-extrabold border shrink-0 ${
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

            {/* Right Scroll Chevron Button (Floating with fade) */}
            {canScrollRight && (
              <div className="absolute right-0 top-0 bottom-0 flex items-center z-20 pl-3 bg-gradient-to-l from-[#070a12] via-[#070a12]/90 to-transparent">
                <button
                  type="button"
                  onClick={() => scrollByAmount(260)}
                  aria-label="Scroll tabs right"
                  title="Scroll tabs right"
                  className="p-1.5 sm:p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-500/40 shadow-lg shadow-black/60 transition shrink-0 active:scale-90 cursor-pointer backdrop-blur-md"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right Zone: Integrated Workspace Stepper & Jump Controller */}
          <div className="shrink-0 flex items-center gap-1 sm:gap-1.5 pl-1.5 sm:pl-3 border-l border-slate-800/80">
            {/* Prev Workspace Button */}
            <button
              type="button"
              onClick={handlePrevTab}
              disabled={currentTabIndex === 0}
              className="p-1.5 sm:px-2 sm:py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-20 disabled:cursor-not-allowed border border-slate-800 transition active:scale-95 shrink-0 cursor-pointer shadow-sm flex items-center gap-1"
              title={currentTabIndex > 0 ? `Previous: ${tabs[currentTabIndex - 1].label}` : 'At first workspace'}
              aria-label="Previous workspace tab"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden xl:inline text-[11px]">Prev</span>
            </button>

            {/* Workspace Index Pill & Quick Jump Selector */}
            <div className="relative" ref={jumpMenuRef}>
              <button
                type="button"
                onClick={() => setIsJumpOpen(!isJumpOpen)}
                className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer min-h-[30px] sm:min-h-[32px] ${
                  isJumpOpen
                    ? 'bg-slate-800 text-amber-300 border-amber-500/50 shadow-md'
                    : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-800 hover:border-slate-700'
                }`}
                title="Click to jump directly to any salon workspace"
                aria-expanded={isJumpOpen}
                aria-haspopup="true"
              >
                <span className="text-[11px] font-extrabold text-amber-400">
                  {currentTabIndex + 1}/{tabs.length}
                </span>
                <span className="hidden md:inline text-[11px] text-slate-300 font-semibold truncate max-w-[90px] lg:max-w-[120px]">
                  {activeTabObj.shortLabel}
                </span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isJumpOpen ? 'rotate-180 text-amber-300' : ''}`} />
              </button>

              {/* Jump Dropdown Menu Popover */}
              {isJumpOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 bg-[#0c101c]/98 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl shadow-black/80 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-1.5 border-b border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        Jump to Workspace
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {tabs.length} tabs
                    </span>
                  </div>

                  <div className="p-1.5 space-y-0.5 max-h-72 overflow-y-auto">
                    {tabs.map((tab, idx) => {
                      const Icon = tab.icon;
                      const isCurr = tab.id === activeTab;

                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(tab.id);
                            setIsJumpOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition cursor-pointer ${
                            isCurr
                              ? isSimple
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold'
                                : 'bg-rose-500/15 text-rose-300 border border-rose-500/30 font-bold'
                              : 'hover:bg-slate-800/80 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[10px] font-mono text-slate-500 w-3.5 text-center">
                              {idx + 1}
                            </span>
                            <Icon className={`w-3.5 h-3.5 shrink-0 ${isCurr ? (isSimple ? 'text-emerald-400' : 'text-rose-400') : 'text-slate-400'}`} />
                            <span className="text-xs truncate">{tab.label}</span>
                          </div>
                          {tab.badge && (
                            <span className={`text-[9px] px-1.5 py-0.2 rounded-full border shrink-0 ml-2 ${tab.badgeColor || 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Next Workspace Button */}
            <button
              type="button"
              onClick={handleNextTab}
              disabled={currentTabIndex === tabs.length - 1}
              className="p-1.5 sm:px-2 sm:py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-20 disabled:cursor-not-allowed border border-slate-800 transition active:scale-95 shrink-0 cursor-pointer shadow-sm flex items-center gap-1"
              title={currentTabIndex < tabs.length - 1 ? `Next: ${tabs[currentTabIndex + 1].label}` : 'At last workspace'}
              aria-label="Next workspace tab"
            >
              <span className="hidden xl:inline text-[11px]">Next</span>
              <ChevronRight className="w-3.5 h-3.5 text-rose-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Ambient Workspace Progress Indicator (2px luxury micro-bar) */}
      <div className="w-full h-[2px] bg-slate-900/90 relative overflow-hidden" title={`Workspace ${currentTabIndex + 1} of ${tabs.length}`}>
        <div
          className={`h-full transition-all duration-300 ease-out ${
            isSimple
              ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 shadow-sm shadow-emerald-500/50'
              : 'bg-gradient-to-r from-rose-600 via-amber-400 to-rose-500 shadow-sm shadow-rose-500/50'
          }`}
          style={{
            width: `${((currentTabIndex + 1) / tabs.length) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}
