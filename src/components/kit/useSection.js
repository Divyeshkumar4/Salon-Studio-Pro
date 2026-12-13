import { useEffect, useState } from 'react';

// The application and section tabs share one selection. Standalone panels
// keep their local selection when there is no parent navigation controller.
export default function useSection(section, onChange, fallback) {
  const [local, setLocal] = useState(section || fallback);
  useEffect(() => {
    if (!onChange && section) setLocal(section);
  }, [section, onChange]);
  return onChange ? [section || fallback, onChange] : [local, setLocal];
}
