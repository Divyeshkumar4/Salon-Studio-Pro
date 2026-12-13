import { useEffect, useState } from 'react';

// Follow the available workspace until the user chooses a layout explicitly.
export default function useListLayout() {
  const [choice, choose] = useState(null);
  const [query] = useState(() => window.matchMedia?.('(min-width: 68rem)'));
  const [wide, setWide] = useState(query?.matches ?? true);
  useEffect(() => {
    const update = () => setWide(query.matches);
    query?.addEventListener('change', update);
    return () => query?.removeEventListener('change', update);
  }, [query]);
  return [choice ?? (wide ? 'table' : 'cards'), choose];
}
