import React, { useLayoutEffect, useRef } from 'react';

// Keep programmatic changes (shortcuts, overview links) visible without
// scrolling the whole page or stealing focus from a field.
export default function SectionTabs({ label, items, value, onChange }) {
  const list = useRef(null);
  useLayoutEffect(() => {
    const el = list.current;
    const main = el.closest('.studio-heading')?.closest('main');
    if (main && el.getBoundingClientRect().top < main.getBoundingClientRect().top) {
      main.scrollTop = 0;
    }
    const selected = el.querySelector('[aria-selected=true]');
    if (!selected) return;
    const edges = () => {
      el.toggleAttribute('data-left', el.scrollLeft > 1);
      el.toggleAttribute('data-right', el.scrollWidth - el.clientWidth - el.scrollLeft > 1);
    };
    const reveal = () => {
      const tab = selected.getBoundingClientRect();
      const viewport = el.getBoundingClientRect();
      if (tab.left < viewport.left || tab.right > viewport.right) {
        el.scrollLeft += tab.left - viewport.left - (viewport.width - tab.width) / 2;
      }
      edges();
    };
    reveal();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(reveal) : null;
    observer?.observe(el);
    observer?.observe(selected);
    el.addEventListener('scroll', edges, { passive: true });
    return () => {
      observer?.disconnect();
      el.removeEventListener('scroll', edges);
    };
  }, [value]);

  function navigate(event, index) {
    const next = {
      Home: 0, End: items.length - 1,
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index + items.length - 1) % items.length,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    list.current.children[next].focus({ preventScroll: true });
    onChange(items[next].id);
  }

  return (
    <div ref={list} className="section-tabs touch-scroll" role="tablist" aria-label={label}>
      {items.map(({ id, label: name, short, Icon }, index) => (
        <button key={id} type="button" role="tab" className="focus-ring"
          aria-label={name} aria-selected={id === value} tabIndex={id === value ? 0 : -1}
          onKeyDown={event => navigate(event, index)} onClick={() => onChange(id)}>
          {Icon && <Icon aria-hidden="true" strokeWidth={1.65} />}
          {short ? <><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{name}</span></> : name}
        </button>
      ))}
    </div>
  );
}
