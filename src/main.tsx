import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Lazy load the App component for faster initial load
import { lazy, Suspense } from 'react';
const App = lazy(() => import('./App.tsx'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-purple-700">Loading your wellness space...</p>
        </div>
      </div>
    }>
      <App />
    </Suspense>
  </StrictMode>
);
