import React from 'react';

// Keep native dragging, keyboard steps and assistive technology on one control.
export default function RangeInput({ min, max, value, className = '', ...props }) {
  const span = max - min;
  const fraction = span > 0 ? Math.min(1, Math.max(0, (value - min) / span)) : 0;
  return (
    <input {...props} type="range" min={min} max={max} value={value}
      disabled={props.disabled || span <= 0}
      className={`studio-range focus-ring ${className}`}
      style={{ '--fill': (fraction * 100) + '%' }} />
  );
}
