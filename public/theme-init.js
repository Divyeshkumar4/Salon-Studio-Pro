// Match App before the first paint, including when storage is blocked.
{
  let saved;
  try { saved = localStorage.getItem('salon_theme'); } catch {}
  const light = saved === 'light' || (saved !== 'dark' && !window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.classList.toggle('light', light);
  root.classList.toggle('dark', !light);
  root.style.colorScheme = light ? 'light' : 'dark';
  document.getElementById('theme-color-meta')?.setAttribute('content', light ? '#f7f7f8' : '#08090a');
}
