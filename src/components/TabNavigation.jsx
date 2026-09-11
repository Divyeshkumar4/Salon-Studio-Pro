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
  ChevronDown,
  Compass,
  Check,
} from 'lucide-react';

export default function TabNavigation({
  activeTab,
  setActiveTab,
  lossCount = 0,
  userMode = 'simple',
}) {
  const isSimple = userMode === 'simple';
  const navRef = useRef(null);
  const jumpMenuRef = useRef(null);
  const sliderTrackRef = useRef(null);
  const mobileScrubberRef = useRef(null);
  const dragCleanupRef = useRef(null);

  const [scrollLeft, setScrollLeft] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isSliderDragging, setIsSliderDragging] = useState(false);
  const [isJumpOpen, setIsJumpOpen] = useState(false);

  // Active Tab Sliding Indicator metrics
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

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
      id: 'expenses',
      label: 'Shop Bills (Rent & Power)',
      shortLabel: 'Shop Bills',
      icon: Building2,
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
      id: 'formulas',
      label: 'How Pricing Works',
      shortLabel: 'Pricing Logic',
      icon: Calculator,
      badge: null,
    },
  ], [lossCount]);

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
      shortLabel: 'Math Proof',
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
  ], [lossCount]);

  const tabs = isSimple ? simpleTabs : proTabs;
  const currentTabIndex = Math.max(0, tabs.findIndex((t) => t.id === activeTab));
  const activeTabObj = tabs[currentTabIndex] || tabs[0];

  // Synchronize exact scroll metrics with equality bail-outs
  const syncScrollState = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const current = Math.max(0, el.scrollLeft);
    const totalMax = Math.max(0, el.scrollWidth - el.clientWidth);
    setScrollLeft((prev) => (Math.abs(prev - current) > 1 ? current : prev));
    setMaxScroll((prev) => (Math.abs(prev - totalMax) > 1 ? totalMax : prev));
    setCanScrollLeft((prev) => (prev !== (current > 4) ? current > 4 : prev));
    setCanScrollRight((prev) => {
      const nextCanRight = totalMax > 4 && current < totalMax - 4;
      return prev !== nextCanRight ? nextCanRight : prev;
    });
  }, []);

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
        behavior: 'smooth',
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
  }, [activeTab, updateIndicator, syncScrollState, userMode]);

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

  // Close jump menu on click outside or Escape
  useEffect(() => {
    if (!isJumpOpen) return;
    const handleClickOutside = (e) => {
      if (jumpMenuRef.current && !jumpMenuRef.current.contains(e.target)) {
        setIsJumpOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsJumpOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isJumpOpen]);

  // Cleanup any active window drag listeners on unmount
  useEffect(() => {
    return () => {
      if (dragCleanupRef.current) {
        dragCleanupRef.current();
      }
    };
  }, []);

  // Nudge tab bar horizontally with smooth animation
  const scrollByAmount = (amount) => {
    const el = navRef.current;
    if (!el) return;
    el.scrollBy({ left: amount, behavior: 'smooth' });
    const t1 = setTimeout(syncScrollState, 50);
    const t2 = setTimeout(syncScrollState, 150);
    const t3 = setTimeout(syncScrollState, 350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  };

  // Keyboard navigation for tab buttons
  const handleTabKeyDown = (e, index) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIdx = (index + 1) % tabs.length;
      setActiveTab(tabs[nextIdx].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIdx = (index - 1 + tabs.length) % tabs.length;
      setActiveTab(tabs[prevIdx].id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveTab(tabs[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveTab(tabs[tabs.length - 1].id);
    }
  };

  // Slider derived metrics
  const hasOverflow = maxScroll > 4;
  const scrollRatio = hasOverflow ? Math.min(1, Math.max(0, scrollLeft / maxScroll)) : 0;
  
  // Dynamic thumb width based on visible ratio (clamped between 20% and 48%)
  const clientWidth = navRef.current ? navRef.current.clientWidth : 1;
  const scrollWidth = navRef.current ? navRef.current.scrollWidth : 1;
  const visibleRatio = scrollWidth > 0 ? clientWidth / scrollWidth : 1;
  const thumbWidthPercent = hasOverflow ? Math.max(20, Math.min(48, visibleRatio * 100)) : 100;
  const thumbLeftPercent = hasOverflow ? scrollRatio * (100 - thumbWidthPercent) : 0;

  // Unified Bulletproof Slider & Scrubber Dragging Engine
  const startDragging = (trackElement, clientX, pointerId) => {
    const el = navRef.current;
    if (!el || !trackElement) return;

    const totalMax = Math.max(0, el.scrollWidth - el.clientWidth);
    if (totalMax <= 0) return;

    // Immediately disable smooth scroll behavior during drag so movement is instantaneous
    el.style.scrollBehavior = 'auto';

    if (pointerId !== undefined && trackElement.setPointerCapture) {
      try {
        trackElement.setPointerCapture(pointerId);
      } catch (err) {
        // Fallback for virtual environments without pointer capture
      }
    }

    const trackRect = trackElement.getBoundingClientRect();
    const trackWidth = trackRect.width;
    const thumbWidthPx = (thumbWidthPercent / 100) * trackWidth;
    const availableTrack = Math.max(1, trackWidth - thumbWidthPx);

    const clickOffsetInTrack = clientX - trackRect.left;
    const currentThumbPx = (thumbLeftPercent / 100) * trackWidth;
    const clickedInsideThumb = clickOffsetInTrack >= currentThumbPx && clickOffsetInTrack <= currentThumbPx + thumbWidthPx;

    let grabOffsetPx = thumbWidthPx / 2;
    if (clickedInsideThumb) {
      // Preserve exact offset where user grabbed thumb (no teleport jump)
      grabOffsetPx = clickOffsetInTrack - currentThumbPx;
    } else {
      // Jump thumb centered to click point smoothly
      const centeredLeft = Math.max(0, Math.min(availableTrack, clickOffsetInTrack - thumbWidthPx / 2));
      const ratio = centeredLeft / availableTrack;
      el.scrollLeft = ratio * totalMax;
      syncScrollState();
    }

    setIsSliderDragging(true);

    const handlePointerMove = (moveEvent) => {
      // Safety: auto-terminate drag if mouse buttons were released outside window
      if (moveEvent.pointerType === 'mouse' && moveEvent.buttons === 0) {
        cleanup();
        return;
      }
      if (!navRef.current) return;
      const currentX = moveEvent.clientX - trackRect.left;
      const targetThumbLeft = Math.max(0, Math.min(availableTrack, currentX - grabOffsetPx));
      const ratio = targetThumbLeft / availableTrack;
      navRef.current.scrollLeft = ratio * totalMax;
      syncScrollState();
    };

    const cleanup = () => {
      setIsSliderDragging(false);
      if (navRef.current) {
        navRef.current.style.scrollBehavior = '';
      }
      if (pointerId !== undefined && trackElement.releasePointerCapture) {
        try {
          trackElement.releasePointerCapture(pointerId);
        } catch (err) {
          // Fallback
        }
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      dragCleanupRef.current = null;
    };

    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  };

  // Keyboard accessibility for slider
  const handleSliderKeyDown = (e) => {
    if (!navRef.current) return;
    const totalMax = Math.max(0, navRef.current.scrollWidth - navRef.current.clientWidth);
    if (totalMax <= 0) return;

    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      scrollByAmount(-120);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      scrollByAmount(120);
    } else if (e.key === 'Home') {
      e.preventDefault();
      navRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      e.preventDefault();
      navRef.current.scrollTo({ left: totalMax, behavior: 'smooth' });
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      scrollByAmount(-navRef.current.clientWidth * 0.75);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      scrollByAmount(navRef.current.clientWidth * 0.75);
    }
  };

  return (
    <div
      style={{ backgroundColor: '#070a12' }}
      className="bg-slate-950/95 sm:bg-[#070a12]/95 border-b border-white/[0.08] sticky top-[calc(56px+env(safe-area-inset-top,0px))] sm:top-20 z-30 backdrop-blur-xl no-print transition-all shadow-lg shadow-black/40 select-none overflow-visible"
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1.5 sm:gap-3 h-12 sm:h-14">
          
          {/* ============================================================ */}
          {/* TAB STRIP CAROUSEL WITH ANIMATED SLIDING INDICATOR */}
          {/* ============================================================ */}
          <div className="relative flex-1 min-w-0 flex items-center overflow-hidden py-1">
            
            {/* Scrollable Tab Container */}
            <nav
              ref={navRef}
              id="salon-workspaces-nav"
              onScroll={syncScrollState}
              className={`relative flex items-center gap-1 sm:gap-1.5 overflow-x-auto overflow-y-hidden py-1.5 scrollbar-none touch-scroll w-full select-none ${
                isSliderDragging ? 'scroll-auto' : 'scroll-smooth'
              }`}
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
                }}
                className={`absolute top-1.5 bottom-1.5 rounded-xl pointer-events-none transition-all duration-200 ease-out z-0 ${
                  isSimple
                    ? 'bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-emerald-500/20 border border-emerald-500/50 shadow-md shadow-emerald-950/50'
                    : 'bg-gradient-to-r from-rose-500/20 via-amber-500/10 to-rose-500/20 border border-rose-500/50 shadow-md shadow-rose-950/50'
                }`}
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
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`relative z-20 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap transition-colors duration-150 shrink-0 cursor-pointer active:scale-95 ${
                      isActive
                        ? isSimple
                          ? 'text-emerald-300 font-extrabold'
                          : 'text-rose-300 font-extrabold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 font-medium'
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

            {/* Interactive Mobile Touch Scrubber (< 640px) */}
            {hasOverflow && (
              <div
                ref={mobileScrubberRef}
                onPointerDown={(e) => {
                  if (e.button === 0 || e.button === undefined || e.pointerType === 'touch' || e.pointerType === 'pen') {
                    startDragging(mobileScrubberRef.current, e.clientX, e.pointerId);
                  }
                }}
                onKeyDown={handleSliderKeyDown}
                tabIndex={0}
                role="slider"
                aria-controls="salon-workspaces-nav"
                aria-orientation="horizontal"
                aria-valuenow={Math.round(scrollRatio * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Mobile tab scrubber"
                title="Tap or drag along track to scrub through salon workspaces"
                className="sm:hidden absolute bottom-0 inset-x-2 h-3.5 -mb-0.5 flex items-center cursor-pointer touch-none z-10 group/scrubber focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/50 rounded-full"
              >
                {/* Scrubber Track Background */}
                <div className="w-full h-1 bg-slate-900/90 rounded-full border border-slate-800/80 overflow-hidden relative group-hover/scrubber:h-1.5 transition-all shadow-inner">
                  {/* Scrubber Progress Fill */}
                  <div
                    className={`h-full ${
                      isSliderDragging ? 'transition-none' : 'transition-all duration-100'
                    } ${
                      isSimple
                        ? 'bg-gradient-to-r from-emerald-500/40 to-teal-400/70'
                        : 'bg-gradient-to-r from-rose-500/40 to-amber-400/70'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.max(0, thumbLeftPercent + thumbWidthPercent / 2))}%`,
                    }}
                  />
                </div>
                {/* Micro Touch Handle Pill */}
                <div
                  style={{
                    left: `${thumbLeftPercent}%`,
                    width: `${thumbWidthPercent}%`,
                  }}
                  className={`absolute top-1/2 -translate-y-1/2 h-2 rounded-full pointer-events-none shadow-sm ${
                    isSliderDragging ? 'transition-none scale-110' : 'transition-all duration-100'
                  } ${
                    isSimple
                      ? 'bg-emerald-400 border border-emerald-300 shadow-emerald-950/60'
                      : 'bg-rose-400 border border-rose-300 shadow-rose-950/60'
                  }`}
                />
              </div>
            )}
          </div>

          {/* ============================================================ */}
          {/* INTEGRATED SLIDER & WORKSPACE NAVIGATOR POD */}
          {/* ============================================================ */}
          <div className="shrink-0 flex items-center gap-1 sm:gap-2 pl-1.5 sm:pl-2.5 border-l border-slate-800/80">
            
            {/* Desktop & Tablet Navigation Slider (>= 640px) */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-900/80 p-0.5 sm:p-1 rounded-xl border border-slate-800 shadow-inner">
              
              {/* Left Nudge Arrow */}
              <button
                type="button"
                onClick={() => scrollByAmount(-220)}
                disabled={!canScrollLeft}
                title={canScrollLeft ? 'Scroll tabs left' : 'Start of tabs'}
                aria-label="Scroll tabs left"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-slate-800/80 hover:bg-slate-700 disabled:opacity-25 disabled:cursor-not-allowed border border-slate-700/60 text-slate-300 hover:text-white transition-all active:scale-90 shrink-0 cursor-pointer flex items-center justify-center shadow-xs"
              >
                <ChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              {/* Interactive Luxury Slider Track */}
              {hasOverflow ? (
                <div
                  ref={sliderTrackRef}
                  onPointerDown={(e) => {
                    if (e.button === 0 || e.button === undefined || e.pointerType === 'touch' || e.pointerType === 'pen') {
                      startDragging(sliderTrackRef.current, e.clientX, e.pointerId);
                    }
                  }}
                  onKeyDown={handleSliderKeyDown}
                  tabIndex={0}
                  role="slider"
                  aria-controls="salon-workspaces-nav"
                  aria-orientation="horizontal"
                  aria-valuenow={Math.round(scrollRatio * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Tab navigation slider"
                  title="Drag or click to scroll through salon workspaces"
                  className={`relative w-20 sm:w-28 md:w-36 h-5 flex items-center cursor-pointer touch-none px-0.5 group/slider focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/50 rounded-lg ${
                    isSliderDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                >
                  {/* Track Groove */}
                  <div className="w-full h-1.5 rounded-full bg-slate-950 border border-slate-800 relative overflow-hidden group-hover/slider:border-slate-700 transition-colors shadow-inner">
                    {/* Progress Fill Bar */}
                    <div
                      className={`h-full ${
                        isSliderDragging ? 'transition-none' : 'transition-all duration-75'
                      } ${
                        isSimple
                          ? 'bg-gradient-to-r from-emerald-500/40 to-teal-400/60'
                          : 'bg-gradient-to-r from-rose-500/40 to-amber-400/60'
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(0, thumbLeftPercent + thumbWidthPercent / 2))}%`,
                      }}
                    />
                  </div>

                  {/* Luxury Glowing Draggable Thumb Pill */}
                  <div
                    style={{
                      left: `${thumbLeftPercent}%`,
                      width: `${thumbWidthPercent}%`,
                    }}
                    className={`absolute top-1/2 -translate-y-1/2 h-2.5 rounded-full flex items-center justify-center select-none shadow-sm ${
                      isSliderDragging
                        ? isSimple
                          ? 'transition-none bg-emerald-400 border border-emerald-300 shadow-md ring-2 ring-emerald-500/30 scale-110'
                          : 'transition-none bg-rose-400 border border-rose-300 shadow-md ring-2 ring-rose-500/30 scale-110'
                        : isSimple
                          ? 'transition-all duration-100 bg-slate-700 hover:bg-slate-600 border border-emerald-500/50 hover:border-emerald-400'
                          : 'transition-all duration-100 bg-slate-700 hover:bg-slate-600 border border-slate-500 hover:border-amber-400/80'
                    }`}
                  >
                    <span className="w-1 h-1 rounded-full bg-white/90 pointer-events-none" />
                  </div>
                </div>
              ) : (
                /* Sleek indicator when all tabs fit without overflow */
                <div
                  className="px-2 py-0.5 text-[10px] font-bold text-slate-400 flex items-center gap-1 select-none"
                  title="All tabs currently visible"
                >
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="hidden md:inline">All Tabs Visible</span>
                </div>
              )}

              {/* Right Nudge Arrow */}
              <button
                type="button"
                onClick={() => scrollByAmount(220)}
                disabled={!canScrollRight}
                title={canScrollRight ? 'Scroll tabs right' : 'End of tabs'}
                aria-label="Scroll tabs right"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-slate-800/80 hover:bg-slate-700 disabled:opacity-25 disabled:cursor-not-allowed border border-slate-700/60 text-slate-300 hover:text-white transition-all active:scale-90 shrink-0 cursor-pointer flex items-center justify-center shadow-xs"
              >
                <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>

            {/* Quick Workspace Jump Selector */}
            <div className="relative" ref={jumpMenuRef}>
              <button
                type="button"
                onClick={() => setIsJumpOpen(!isJumpOpen)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer min-h-[30px] sm:min-h-[32px] ${
                  isJumpOpen
                    ? 'bg-slate-800 text-amber-300 border-amber-500/50 shadow-md'
                    : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-800 hover:border-slate-700'
                }`}
                title="Jump directly to any salon workspace"
                aria-expanded={isJumpOpen}
                aria-haspopup="true"
                aria-label="Workspace quick picker"
              >
                <Compass className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="text-[11px] font-mono font-extrabold text-amber-400">
                  {currentTabIndex + 1}/{tabs.length}
                </span>
                <span className="hidden md:inline text-[11px] text-slate-300 font-semibold truncate max-w-[85px] lg:max-w-[120px]">
                  {activeTabObj.shortLabel}
                </span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isJumpOpen ? 'rotate-180 text-amber-300' : ''}`} />
              </button>

              {/* Jump Dropdown Popover */}
              {isJumpOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 bg-[#0c101c]/98 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl shadow-black/90 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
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

                  <div className="p-1.5 space-y-0.5 max-h-72 overflow-y-auto touch-scroll">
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
                            <span className="text-[10px] font-mono text-slate-500 w-3.5 text-center shrink-0">
                              {idx + 1}
                            </span>
                            <Icon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isCurr
                                  ? isSimple
                                    ? 'text-emerald-400'
                                    : 'text-rose-400'
                                  : 'text-slate-400'
                              }`}
                            />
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
