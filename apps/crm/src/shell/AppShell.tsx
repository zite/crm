import { Warning } from '@phosphor-icons/react';
import { useEffect, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { checkIn } from '../functions/checkIn.functions';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/Layout';
import { TooltipProvider } from '../ui/Tooltip';
import { AppActionsProvider, useAppActions } from '../lib/app-actions';
import { useHotkeys, useSequenceHotkeys } from '../lib/hotkeys';
import { WorkspaceProvider, useWorkspaceQuery, useWorkspace } from '../lib/workspace';
import { CommandPalette } from './CommandPalette';
import { CreateDialogs } from './CreateDialogs';
import { RecordSheets } from './RecordSheets';
import { ShortcutsDialog } from './ShortcutsDialog';
import { TopBar } from './TopBar';

/** The frame: top bar, one scrolling main, and the app-wide overlays. */
/** The record a shortcut should act on: whatever is open. */
function recordFromPath(pathname: string): Record<string, string> {
  const [, section, id] = pathname.split('/');
  if (!id) return {};
  if (section === 'deals') return { dealId: id };
  if (section === 'companies') return { companyId: id };
  if (section === 'contacts') return { contactId: id };
  if (section === 'leads') return { leadId: id };
  return {};
}

/**
 * Opens the picker on a labelled fact in the record rail. Returns false when the
 * page has no such fact, so the key falls through to whatever else wants it
 * instead of being silently eaten on a list page.
 */
function openFact(...slugs: string[]) {
  for (const slug of slugs) {
    const button = document.querySelector<HTMLElement>(`[data-fact="${slug}"] button:not([disabled])`);
    if (button) {
      button.click();
      return;
    }
  }
  return false;
}

function Shell({ children }: { children: ReactNode }) {
  const actions = useAppActions();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useHotkeys({
    'mod+k': () => actions.setPaletteOpen(true),
    '?': () => actions.setShortcutsOpen(true),
    c: () => actions.openCreate('deal', recordFromPath(pathname)),
    'shift+c': () => actions.openCreate('contact'),
    t: () => actions.openCreate('task', recordFromPath(pathname)),
    // Advertised in the New menu and the shortcuts sheet, so it has to work.
    l: () => actions.openCreate('activity', recordFromPath(pathname)),
    a: () => openFact('owner'),
    d: () => openFact('close-date', 'due-date', 'expires'),
  });
  useSequenceHotkeys('g', {
    h: () => navigate({ to: '/home' }),
    l: () => navigate({ to: '/leads' }),
    d: () => navigate({ to: '/deals' }),
    o: () => navigate({ to: '/companies' }),
    p: () => navigate({ to: '/contacts' }),
    t: () => navigate({ to: '/tasks' }),
    r: () => navigate({ to: '/reports' }),
    i: () => navigate({ to: '/inbox' }),
    s: () => navigate({ to: '/settings/$section', params: { section: 'general' } }),
  });

  return (
    <div className="flex h-dvh flex-col bg-paper">
      <TopBar />
      <main id="main" className="min-h-0 flex-1 overflow-y-auto">
        {children}
      </main>
      <CommandPalette />
      <CreateDialogs />
      <RecordSheets />
      <ShortcutsDialog open={actions.shortcutsOpen} onOpenChange={actions.setShortcutsOpen} />
    </div>
  );
}

/**
 * Renders the app around the workspace the layout's loader already fetched. A
 * fresh install opens straight into it, empty: the sample data only loads when
 * an admin asks for it from Settings → Sample data.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { data } = useWorkspaceQuery();
  useCheckIn();
  return (
    <WorkspaceProvider data={data}>
      <TooltipProvider>
        <AppActionsProvider>
          <Shell>{children}</Shell>
        </AppActionsProvider>
      </TooltipProvider>
    </WorkspaceProvider>
  );
}

/**
 * Once the app shows, records the visit and sets up a fresh install (your
 * Members record, the settings, a starter pipeline). When that made anything,
 * everything on screen loads again so it shows.
 */
function useCheckIn() {
  const qc = useQueryClient();
  useEffect(() => {
    checkIn({ data: {} })
      .then(result => {
        if (result.changed) void qc.invalidateQueries();
      })
      .catch(error => console.error('Check-in failed', error));
  }, [qc]);
}

/** The whole app failed to load: shown in place of the shell. */
export function WorkspaceError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className="flex h-dvh items-center justify-center bg-paper">
      <EmptyState
        icon={<Warning size={22} weight="duotone" />}
        title="We couldn’t load your workspace"
        actions={
          <Button variant="primary" onClick={onRetry}>
            Try again
          </Button>
        }
      >
        {(error as Error)?.message ?? 'Something went wrong on the way to the server.'}
      </EmptyState>
    </div>
  );
}

export { useWorkspace };
