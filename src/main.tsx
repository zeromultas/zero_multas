import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App';

declare global {
  interface Window {
    __zmDeferredPrompt?: Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
  }
}

// Capture beforeinstallprompt early so Android install button always works on first tap
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__zmDeferredPrompt = e as Window['__zmDeferredPrompt'];
  window.dispatchEvent(new Event('zm-install-ready'));
});

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
