import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './index.css';
import './design/workspace.css';
import './design/operations.css';

// Defensive Clickjacking / Frame-busting Protection
if (typeof window !== 'undefined' && window.top !== window.self) {
  try {
    window.top.location = window.self.location;
  } catch {
    document.documentElement.style.display = 'none';
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Let the first screen finish loading before fetching the other destinations.
  const install = () => navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    .catch(() => window.dispatchEvent(new Event('salon-offline-unavailable')));
  if (document.readyState === 'complete') install();
  else window.addEventListener('load', install, { once: true });
}
