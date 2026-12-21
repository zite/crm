import { createFileRoute, Outlet, useLocation, useNavigate, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { Suspense, useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { rememberTimeZone } from '../lib/format';
import { initTheme } from '../lib/theme';
import { workspaceQuery } from '../lib/workspace';
import { AppShell, WorkspaceError } from '../shell/AppShell';
import { RouteBoundary } from '../shell/RouteBoundary';
import { ListSkeleton, Skeleton } from '../ui/Layout';

export const Route = createFileRoute('/_app')({
  ssr: 'data-only',
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQuery()),
  component: AppLayout,
  errorComponent: AppLayoutError,
});

function AppLayoutError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const queryReset = useQueryErrorResetBoundary();
  return (
    <WorkspaceError
      error={error}
      onRetry={() => {
        queryReset.reset();
        reset();
        void router.invalidate();
      }}
    />
  );
}

/** Phones put toasts at the top: the bulk bar owns the bottom of the screen. */
function useToastPosition() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 639px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return narrow ? ('top-center' as const) : ('bottom-right' as const);
}

/** Every navigation starts at the top of the page, not where the last one left off. */
function ScrollToTop({ pathname }: { pathname: string }) {
  useEffect(() => {
    document.getElementById('main')?.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="flex flex-col">
      <div className="px-5 pt-6 sm:px-8">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-3 h-8 w-64" />
        <Skeleton className="mt-3 h-4 w-96" />
      </div>
      <ListSkeleton rows={6} className="mt-6" />
    </div>
  );
}

function AppLayout() {
  const toastPosition = useToastPosition();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    initTheme();
    rememberTimeZone();
  }, []);
  return (
    <>
      <AppShell>
        <ScrollToTop pathname={pathname} />
        <RouteBoundary routeKey={pathname} onHome={() => void navigate({ to: '/home' })}>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </RouteBoundary>
      </AppShell>
      <Toaster position={toastPosition} offset={16} toastOptions={{ duration: 4500 }} />
    </>
  );
}
