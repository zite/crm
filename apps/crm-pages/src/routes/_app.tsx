import { createFileRoute, Outlet } from '@tanstack/react-router';
import { Suspense, useEffect } from 'react';
import { Toaster } from 'sonner';
import { Loading } from '../ui/kit';

export const Route = createFileRoute('/_app')({
  ssr: 'data-only',
  component: PublicLayout,
});

/**
 * The public side of the CRM: a web form (/f/:slug), a meeting link (/m/:slug)
 * and its manage page (/m/booking/:token), a quote (/q/:token) and unsubscribe
 * (/u/:token). The pages follow the visitor's operating system theme.
 */
function PublicLayout() {
  useEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', dark.matches);
    apply();
    dark.addEventListener('change', apply);
    return () => dark.removeEventListener('change', apply);
  }, []);
  return (
    <>
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
      <Toaster position="top-center" offset={16} />
    </>
  );
}
