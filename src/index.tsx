import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { ErrorFallback } from '@/components/ErrorFallback';
import { AndroidBackHandler } from '@/components/AndroidBackHandler';
import { initReminder } from '@/lib/reminder';
import App from './app';
import './index.css';

initReminder();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <AndroidBackHandler />
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <App />
      </ErrorBoundary>
    </HashRouter>
  </StrictMode>,
);
