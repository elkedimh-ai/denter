import { StrictMode, useSyncExternalStore, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { subscribeToHash, getHashSnapshot, getHashServerSnapshot } from './utils/routerStore';

const AdminApp = lazy(() => import('./admin/AdminApp'));

export function MainApp() {
  const isAdmin = useSyncExternalStore(
    subscribeToHash,
    getHashSnapshot,
    getHashServerSnapshot
  );

  if (isAdmin) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
            <div className="text-center space-y-3">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-[var(--text-muted)] font-sans font-medium">Loading Admin...</p>
            </div>
          </div>
        }
      >
        <AdminApp />
      </Suspense>
    );
  }

  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MainApp />
  </StrictMode>,
);
