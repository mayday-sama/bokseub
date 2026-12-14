import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import essentials from '@/data/decks/essentials.json';
import { openDatabase } from '@/db/client';
import { deckFileSchema } from '@/features/decks/deck-file';
import { ensureBuiltinDeck } from '@/features/decks/repository';
import { createScheduler, type Scheduler } from '@/features/srs/scheduler';

import migrations from '../../drizzle/migrations';

const SchedulerContext = createContext<Scheduler | null>(null);

/** The FSRS scheduler, created once at startup and shared by every screen. */
export function useScheduler(): Scheduler {
  const scheduler = use(SchedulerContext);
  if (!scheduler) throw new Error('useScheduler must be used inside <DataProvider>');
  return scheduler;
}

/** Everything that must happen before the first screen, in order. */
async function prepareData(): Promise<Scheduler> {
  const db = await openDatabase();
  // Creates or updates the tables from the SQL files in drizzle/.
  await migrate(db, migrations);
  // Imports the built-in deck on first launch (or when the app ships a new version of it).
  ensureBuiltinDeck(db, deckFileSchema.parse(essentials));
  return createScheduler();
}

/**
 * Gets the local data ready, then shows the app. Until then it renders
 * `fallback` (the splash screen stays up).
 */
export function DataProvider({
  children,
  fallback,
  renderError,
}: {
  children: ReactNode;
  fallback: ReactNode;
  renderError: (error: Error) => ReactNode;
}) {
  const [scheduler, setScheduler] = useState<Scheduler | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    prepareData().then(
      (ready) => !cancelled && setScheduler(ready),
      (e: Error) => !cancelled && setError(e),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return renderError(error);
  if (!scheduler) return fallback;
  return <SchedulerContext value={scheduler}>{children}</SchedulerContext>;
}
