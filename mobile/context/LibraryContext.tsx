import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  AppSettings,
  SavedLink,
  LibraryState,
  createLibraryStore,
  initialState,
  parseBackup,
} from '../lib/library-store';
export type { AppSettings, SavedLink } from '../lib/library-store';
interface LibraryContextValue extends LibraryState {
  isLoaded: boolean;
  addLink: (
    link: Omit<SavedLink, 'id' | 'createdAt' | 'favorite'>,
  ) => Promise<boolean>;
  updateLink: (link: SavedLink) => Promise<boolean>;
  removeLink: (id: string) => Promise<boolean>;
  toggleFavorite: (id: string) => Promise<boolean>;
  setSortOrder: (sortOrder: AppSettings['sortOrder']) => Promise<boolean>;
  createBackup: () => Promise<string>;
  restoreBackup: (text: string) => Promise<number | null>;
  clearLibrary: () => Promise<boolean>;
}
const LibraryContext = createContext<LibraryContextValue | null>(null);
export function LibraryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState('');
  const [showOriginal, setShowOriginal] = useState(false);
  const storeRef = useRef<ReturnType<typeof createLibraryStore> | null>(null);
  if (!storeRef.current)
    storeRef.current = createLibraryStore(AsyncStorage, setState, setError);
  const store = storeRef.current;
  useEffect(() => {
    let active = true;
    void store.load().then(() => {
      if (active) setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [store]);
  const value = useMemo<LibraryContextValue>(
    () => ({
      ...state,
      isLoaded,
      addLink: (link) =>
        store.mutate((current) => ({
          ...current,
          links: [
            {
              ...link,
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
              createdAt: new Date().toISOString(),
              favorite: false,
            },
            ...current.links,
          ],
        })),
      updateLink: (link) =>
        store.mutate((current) => ({
          ...current,
          links: current.links.map((item) =>
            item.id === link.id ? link : item,
          ),
        })),
      removeLink: (id) =>
        store.mutate((current) => ({
          ...current,
          links: current.links.filter((item) => item.id !== id),
        })),
      toggleFavorite: (id) =>
        store.mutate((current) => ({
          ...current,
          links: current.links.map((item) =>
            item.id === id ? { ...item, favorite: !item.favorite } : item,
          ),
        })),
      setSortOrder: (sortOrder) =>
        store.mutate((current) => ({ ...current, settings: { sortOrder } })),
      createBackup: async () => {
        const exportedAt = new Date().toISOString();
        let json = '';
        const ok = await store.mutate((current) => {
          json = JSON.stringify(
            {
              version: 1,
              exportedAt,
              links: current.links,
              settings: current.settings,
            },
            null,
            2,
          );
          return { ...current, lastBackupAt: exportedAt };
        });
        if (!ok)
          throw new Error(
            'Could not create a backup. Your previous data is unchanged.',
          );
        return json;
      },
      restoreBackup: async (text) => {
        const backup = parseBackup(text);
        const ok = await store.mutate(
          (current) => ({ ...current, ...backup }),
          true,
        );
        return ok ? backup.links.length : null;
      },
      clearLibrary: () =>
        store.mutate((current) => ({ ...current, links: [] }), true),
    }),
    [state, isLoaded, store],
  );
  return (
    <LibraryContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {error ? (
          <View style={{ padding: 16, backgroundColor: '#141414' }}>
            <Text accessibilityRole="alert" style={{ color: '#FFBA2E' }}>
              {error}
            </Text>
            {store.original() !== null ? (
              <Pressable onPress={() => setShowOriginal((current) => !current)}>
                <Text style={{ color: '#fff', paddingVertical: 8 }}>
                  Show original data for manual backup
                </Text>
              </Pressable>
            ) : null}
            {showOriginal ? (
              <Text selectable style={{ color: '#fff' }}>
                {store.original()}
              </Text>
            ) : null}
          </View>
        ) : null}
        {children}
      </View>
    </LibraryContext.Provider>
  );
}
export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context)
    throw new Error('useLibrary must be used inside LibraryProvider');
  return context;
}
