import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './index.css';
import App from './App.tsx';

// Ensure cute Kirby Friend Heart icon is immediately active in the browser tab
const HEART_FAVICON_DATA_URI =
  'data:image/png;base64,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';

function ensureFavicon() {
  try {
    let link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/png';
    link.href = HEART_FAVICON_DATA_URI;
  } catch {
    // ignore
  }
}
ensureFavicon();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
