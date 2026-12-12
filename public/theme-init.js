// Apply the saved colors before the first paint.
try {
  const light = localStorage.getItem('salon_theme') === 'light';
  const root = document.documentElement;
  root.classList.toggle('light', light);
  root.classList.toggle('dark', !light);
  root.style.colorScheme = light ? 'light' : 'dark';
  document.getElementById('theme-color-meta')?.setAttribute('content', light ? '#f7f7f8' : '#08090a');
} catch { /* The default dark theme also works when storage is unavailable. */ }
