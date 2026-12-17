import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '@/platform/styles/global.css';
import '@/platform/styles/theme.css';

// Phase 1 entry. Phase 2 wraps App in the router.
const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('missing #root');
createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
