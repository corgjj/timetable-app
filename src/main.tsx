import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { installIosStandaloneHeightFix } from './lib/iosViewport';
import './index.css';

installIosStandaloneHeightFix();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline support when installed to the Home Screen (production builds only,
// so the dev server never serves stale cached files).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((err) => console.warn('SW registration failed', err));
  });
}
