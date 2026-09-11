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
  const sliderTrackRef = useRef(null);

  const [scrollLeft, setScrollLeft] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isSliderDragging, setIsSliderDragging] = useState(false);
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
  const totalTabs = tabs.length;
  const currentTabIndex = Math.max(0, tabs.findIndex((t) => t.id === activeTab));
  const activeTabObj = tabs[currentTabIndex] || tabs[0];

  // Drag-to-scroll refs for mouse drag on the tab strip
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const dragDistanceRef = useRef(0);

  // Sync scroll status with exact scrollLeft and maxScroll bounds
  const syncScrollState = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const currentScroll = Math.max(0, el.scrollLeft);
    const totalMax = Math.max(0, el.scrollWidth - el.clientWidth);
    setScrollLeft(currentScroll);
    setMaxScroll(totalMax);
    setCanScrollLeft(currentScroll > 4);
    setCanScrollRight(totalMax > 4 && currentScroll < totalMax - 4);
  }, []);

  // Allow vertical mouse wheel on laptop/desktop to scroll tabs horizontally smoothly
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
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [syncScrollState]);

  // Listen for scroll, resize, and container layout changes
  useEffect(() => {
    syncScrollState();
    const timer1 = setTimeout(syncScrollState, 50);
    const timer2 = setTimeout(syncScrollState, 200);
    const timer3 = setTimeout(syncScrollState, 500);

    window.addEventListener('resize', syncScrollState, { passive: true });

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && navRef.current) {
      ro = new ResizeObserver(() => {
        syncScrollState();
      });
      ro.observe(navRef.current);
      if (navRef.current.parentElement) {
        ro.observe(navRef.current.parentElement);
      }
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', syncScrollState);
    };
  }, [syncScrollState, tabs]);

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
      setTimeout(syncScrollState, 100);
      setTimeout(syncScrollState, 350);
    }
  }, [activeTab, syncScrollState]);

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

  // Pointer drag-to-scroll on the tab strip
  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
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
      syncScrollState();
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
    setTimeout(syncScrollState, 50);
    setTimeout(syncScrollState, 150);
    setTimeout(syncScrollState, 300);
  };

  const handleTabClick = (tabId) => {
    // Only switch if this wasn't an intentional scroll drag (> 8px movement)
    if (dragDistanceRef.current > 8) {
      return;
    }
    setActiveTab(tabId);
  };

  // Slider derived metrics
  const hasOverflow = maxScroll > 2;
  const scrollRatio = hasOverflow ? Math.min(1, Math.max(0, scrollLeft / maxScroll)) : 0;
  const thumbWidthPercent = hasOverflow ? 24 : 100;
  const thumbLeftPercent = hasOverflow ? scrollRatio * (100 - thumbWidthPercent) : 0;

  // Continuous slider pointer drag handler — smoothly scrolls the tab bar without switching active tab
  const handleSliderPointerDown = (e) => {
    if (e.button !== 0) return; // Left click / primary touch only
    const el = navRef.current;
    const track = sliderTrackRef.current;
    if (!el || !track) return;

    const totalMax = Math.max(0, el.scrollWidth - el.clientWidth);
    if (totalMax <= 0) return;

    const trackRect = track.getBoundingClientRect();
    const trackWidth = trackRect.width;
    const thumbWidthPx = (thumbWidthPercent / 100) * trackWidth;
    const availableTrack = Math.max(1, trackWidth - thumbWidthPx);

    setIsSliderDragging(true);

    const applyScrollFromClientX = (clientX) => {
      const clickX = clientX - trackRect.left;
      const centeredLeft = Math.max(0, Math.min(availableTrack, clickX - thumbWidthPx / 2));
      const ratio = centeredLeft / availableTrack;
      const targetScroll = ratio * totalMax;
      el.scrollLeft = targetScroll;
      setScrollLeft(targetScroll);
      setMaxScroll(totalMax);
      setCanScrollLeft(targetScroll > 4);
      setCanScrollRight(totalMax > 4 && targetScroll < totalMax - 4);
    };

    applyScrollFromClientX(e.clientX);

    const handlePointerMove = (moveEvent) => {
      applyScrollFromClientX(moveEvent.clientX);
    };

    const handlePointerUp = () => {
      setIsSliderDragging(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
  };

  return (
    <div className="bg-[#070a12]/95 border-b border-slate-800/80 sticky top-[56px] sm:top-20 z-30 backdrop-blur-xl no-print transition-all shadow-lg shadow-black/40 select-none overflow-visible">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1 sm:gap-3 h-12 sm:h-13">
          {/* Main Tab Strip Carousel */}
          <div className="relative flex-1 min-w-0 flex items-center">
            {/* Left Scroll Chevron Button (Floating with fade) */}
            {canScrollLeft && (
              <div className="absolute left-0 top-0 bottom-0 flex items-center z-20 pr-3 bg-gradient-to-r from-[#070a12] via-[#070a12]/90 to-transparent">
                <button
                  type="button"
                  onClick={() => scrollByAmount(-240)}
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
              id="salon-workspaces-nav"
              onScroll={syncScrollState}
              onPointerDown={handlePointerDown}
              className={`flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto overflow-y-hidden py-1 scrollbar-none touch-scroll w-full cursor-grab active:cursor-grabbing select-none ${
                isSliderDragging || isDraggingRef.current ? 'scroll-auto' : 'scroll-smooth'
              }`}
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
                  onClick={() => scrollByAmount(240)}
                  aria-label="Scroll tabs right"
                  title="Scroll tabs right"
                  className="p-1.5 sm:p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-amber-400 border border-amber-500/40 shadow-lg shadow-black/60 transition shrink-0 active:scale-90 cursor-pointer backdrop-blur-md"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            )}

            {/* Subtle hairline scroll indicator along bottom edge of tab strip */}
            {hasOverflow && (
              <div className="absolute bottom-0.5 inset-x-2 h-[2px] bg-slate-800/60 rounded-full overflow-hidden pointer-events-none">
                <div
                  className={`h-full transition-all duration-75 rounded-full ${
                    isSimple ? 'bg-emerald-500/50' : 'bg-rose-500/50'
                  }`}
                  style={{
                    width: `${thumbWidthPercent}%`,
                    marginLeft: `${thumbLeftPercent}%`,
                  }}
                />
              </div>
            )}
          </div>

          {/* Right Zone: Integrated Slider & Quick Workspace Jump Selector (Same Box / Same Row) */}
          <div className="shrink-0 flex items-center gap-1 sm:gap-2 pl-1 sm:pl-2.5 border-l border-slate-800/80">
            {/* Integrated Tab Bar Scroll Slider */}
            <div className="flex items-center gap-1 bg-slate-900/80 p-0.5 sm:p-1 rounded-xl border border-slate-800 shadow-inner">
              {/* Left Nudge Arrow Button */}
              <button
                type="button"
                onClick={() => scrollByAmount(-220)}
                disabled={!canScrollLeft}
                title={canScrollLeft ? 'Scroll tabs left' : 'Already at beginning'}
                aria-label="Scroll tabs left"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-slate-800/80 hover:bg-slate-700 disabled:opacity-20 disabled:cursor-not-allowed border border-slate-700/60 text-slate-300 hover:text-white transition-all active:scale-95 shrink-0 cursor-pointer flex items-center justify-center"
              >
                <ChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              {/* Mini Slider Track */}
              <div
                ref={sliderTrackRef}
                onPointerDown={handleSliderPointerDown}
                role="slider"
                aria-controls="salon-workspaces-nav"
                aria-orientation="horizontal"
                aria-valuenow={Math.round(scrollRatio * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Scroll tabs navigation bar"
                title="Slide or click to scroll tabs"
                className="relative w-14 sm:w-20 md:w-28 h-5 flex items-center cursor-pointer group/slider touch-none px-0.5"
              >
                {/* Visual Track Groove */}
                <div className="w-full h-1.5 rounded-full bg-slate-950 border border-slate-800/90 relative overflow-hidden group-hover/slider:border-slate-700 transition-colors shadow-inner">
                  {/* Subtle dark track indicator */}
                  <div
                    className="h-full bg-slate-700/80 transition-all duration-75"
                    style={{ width: `${Math.max(0, Math.min(100, (scrollRatio * 100) + (thumbWidthPercent / 2)))}%` }}
                  />
                </div>

                {/* Draggable Sleek Luxury Slider Thumb Pill */}
                <div
                  style={{
                    left: `${thumbLeftPercent}%`,
                    width: `${thumbWidthPercent}%`,
                  }}
                  className={`absolute top-1/2 -translate-y-1/2 h-2.5 rounded-full flex items-center justify-center select-none shadow-sm cursor-grab active:cursor-grabbing transition-all ${
                    isSliderDragging
                      ? isSimple
                        ? 'duration-0 bg-slate-600 border border-emerald-400 shadow-md ring-2 ring-emerald-500/20 scale-105'
                        : 'duration-0 bg-slate-600 border border-rose-400 shadow-md ring-2 ring-rose-500/20 scale-105'
                      : 'duration-100 bg-slate-800 hover:bg-slate-700 border border-slate-500/80 hover:border-slate-400'
                  }`}
                >
                  <span className="w-1 h-1 rounded-full bg-slate-400/80 pointer-events-none" />
                </div>
              </div>

              {/* Right Nudge Arrow Button */}
              <button
                type="button"
                onClick={() => scrollByAmount(220)}
                disabled={!canScrollRight}
                title={canScrollRight ? 'Scroll tabs right' : 'Already at end'}
                aria-label="Scroll tabs right"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-slate-800/80 hover:bg-slate-700 disabled:opacity-20 disabled:cursor-not-allowed border border-slate-700/60 text-slate-300 hover:text-white transition-all active:scale-95 shrink-0 cursor-pointer flex items-center justify-center"
              >
                <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>

            {/* Workspace Index Pill & Quick Jump Selector */}
            <div className="relative" ref={jumpMenuRef}>
              <button
                type="button"
                onClick={() => setIsJumpOpen(!isJumpOpen)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer min-h-[30px] sm:min-h-[32px] ${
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
          </div>
        </div>
      </div>
    </div>
  );
}
