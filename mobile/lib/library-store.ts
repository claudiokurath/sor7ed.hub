export const STORAGE_KEY = 'sor7ed-mobile-library-v1';
export interface SavedLink {
  id: string;
  title: string;
  url: string;
  note: string;
  createdAt: string;
  favorite: boolean;
}
export interface AppSettings {
  sortOrder: 'newest' | 'oldest';
}
export interface LibraryState {
  links: SavedLink[];
  settings: AppSettings;
  lastBackupAt: string | null;
}
export const initialState = (): LibraryState => ({
  links: [],
  settings: { sortOrder: 'newest' },
  lastBackupAt: null,
});

export function webAddress(raw: string): URL {
  const text = raw.trim();
  // Reject whitespace before URL normalisation (some engines percent-encode it).
  if (!text || /\s/.test(text))
    throw new Error('Enter a valid website address.');
  const value = new URL(
    /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`,
  );
  if (
    !['http:', 'https:'].includes(value.protocol) ||
    !value.hostname ||
    value.username ||
    value.password ||
    /%/.test(value.hostname)
  ) {
    throw new Error(
      'Enter a valid website address without a username or password.',
    );
  }
  return value;
}
export function isSavedLink(value: unknown): value is SavedLink {
  if (!value || typeof value !== 'object') return false;
  const link = value as Partial<SavedLink>;
  if (
    !['id', 'title', 'url', 'note', 'createdAt'].every(
      (key) => typeof (link as Record<string, unknown>)[key] === 'string',
    ) ||
    !link.id ||
    !Number.isFinite(Date.parse(link.createdAt!)) ||
    typeof link.favorite !== 'boolean'
  )
    return false;
  try {
    webAddress(link.url!);
    return /^https?:\/\//i.test(link.url!);
  } catch {
    return false;
  }
}
function validateLinks(value: unknown): SavedLink[] {
  if (
    !Array.isArray(value) ||
    !value.every(isSavedLink) ||
    new Set(value.map((link) => link.id)).size !== value.length
  ) {
    throw new Error('One or more saved links are invalid.');
  }
  return value;
}
export function parseBackup(text: string): {
  links: SavedLink[];
  settings: AppSettings;
} {
  let backup;
  try {
    backup = JSON.parse(text);
  } catch {
    throw new Error('That backup is not valid JSON.');
  }
  if (!backup || backup.version !== 1)
    throw new Error('This backup format is not supported.');
  return {
    links: validateLinks(backup.links),
    settings: {
      sortOrder: backup.settings?.sortOrder === 'oldest' ? 'oldest' : 'newest',
    },
  };
}
interface Storage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
// Writes are serialised and applied to the latest durable state. A failed write
// never publishes success, loses a queued edit, or overwrites unreadable data.
export function createLibraryStore(
  storage: Storage,
  changed: (state: LibraryState) => void,
  report: (error: string) => void,
) {
  let state = initialState();
  let loaded = false;
  let blocked = false;
  let original: string | null = null;
  let loading: Promise<void> | undefined;
  let queue: Promise<unknown> = Promise.resolve();
  return {
    load() {
      return (loading ??= (async () => {
        try {
          original = await storage.getItem(STORAGE_KEY);
          if (original !== null) {
            const value = JSON.parse(original);
            if (
              !value ||
              !['newest', 'oldest'].includes(value.settings?.sortOrder) ||
              !(
                value.lastBackupAt === null ||
                (typeof value.lastBackupAt === 'string' &&
                  Number.isFinite(Date.parse(value.lastBackupAt)))
              )
            )
              throw new Error();
            state = {
              links: validateLinks(value.links),
              settings: value.settings,
              lastBackupAt: value.lastBackupAt,
            };
          }
          changed(state);
        } catch {
          blocked = true;
          report(
            'Your saved library could not be read. It has been left untouched. Copy the original data before restoring a backup or clearing the library.',
          );
        } finally {
          loaded = true;
        }
      })());
    },
    original: () => original,
    snapshot: () => state,
    mutate(
      transform: (current: LibraryState) => LibraryState,
      recover = false,
    ): Promise<boolean> {
      const operation = queue.then(async () => {
        if (!loaded || (blocked && !recover)) {
          report(
            'Your library is unavailable. The previous data has been left untouched. Reload, or use Backups to restore a validated backup.',
          );
          return false;
        }
        try {
          const next = transform(state);
          const serialized = JSON.stringify(next);
          await storage.setItem(STORAGE_KEY, serialized);
          original = serialized;
          state = next;
          blocked = false;
          changed(next);
          report('');
          return true;
        } catch {
          report(
            'Could not save to this device. Your previous library is unchanged. Free some storage and try again.',
          );
          return false;
        }
      });
      queue = operation;
      return operation;
    },
  };
}
