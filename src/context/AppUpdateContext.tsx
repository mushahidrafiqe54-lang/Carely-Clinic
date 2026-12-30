import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { registerSW } from 'virtual:pwa-register';

interface AppUpdateContextValue {
  hasUpdate: boolean;
  isUpdating: boolean;
  showUpdateModal: boolean;
  currentVersion: string | null;
  latestVersion: string | null;
  applyUpdate: () => Promise<void>;
  checkForUpdates: () => Promise<void>;
  dismissUpdateModal: () => void;
}

const AppUpdateContext = createContext<AppUpdateContextValue>({
  hasUpdate: false,
  isUpdating: false,
  showUpdateModal: false,
  currentVersion: null,
  latestVersion: null,
  applyUpdate: async () => {},
  checkForUpdates: async () => {},
  dismissUpdateModal: () => {},
});

const SEEN_UPDATES_STORAGE_KEY = 'tabanicare_seen_update_modals_v1';

function readMetaAppVersion(): string | null {
  if (typeof document === 'undefined') return null;
  const meta = document.querySelector('meta[name="app-version"]');
  const value = meta?.getAttribute('content')?.trim();
  return value || null;
}

function getSeenUpdateKeys(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEEN_UPDATES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function markUpdateKeySeen(key: string): void {
  if (typeof window === 'undefined' || !key) return;
  try {
    const existing = getSeenUpdateKeys();
    if (existing.includes(key)) return;
    const updated = [...existing.slice(-19), key];
    window.localStorage.setItem(SEEN_UPDATES_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function AppUpdateProvider({ children }: { children: ReactNode }) {
  const [swNeedRefresh, setSwNeedRefresh] = useState(false);
  const [serverHasUpdate, setServerHasUpdate] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentVersion, setCurrentVersion] = useState<string | null>(null);
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [visibleModalKey, setVisibleModalKey] = useState<string | null>(null);

  const bootVersionRef = useRef<string | null>(null);
  const shownThisLoadRef = useRef(false);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const checkingRef = useRef(false);

  const checkForUpdates = useCallback(async () => {
    if (checkingRef.current || typeof window === 'undefined') return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    checkingRef.current = true;
    try {
      const response = await fetch(`/api/app-version?t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) return;
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;

      const data = (await response.json()) as { version?: unknown };
      const nextVersion =
        typeof data?.version === 'string' && data.version.trim()
          ? data.version.trim()
          : null;

      if (!nextVersion) return;

      if (!bootVersionRef.current) {
        bootVersionRef.current = nextVersion;
        setCurrentVersion(nextVersion);
        return;
      }

      if (nextVersion !== bootVersionRef.current) {
        setLatestVersion(nextVersion);
        setServerHasUpdate(true);
        swRegRef.current?.update().catch(() => {});
      }
    } catch {
      // Ignore transient offline or network hiccups during background checks
    } finally {
      checkingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const metaVersion = readMetaAppVersion();
    bootVersionRef.current = metaVersion;
    setCurrentVersion(metaVersion);

    let swIntervalId: number | null = null;

    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          setSwNeedRefresh(true);
        },
        onRegisteredSW(_swUrl, registration) {
          if (!registration) return;
          swRegRef.current = registration;

          if (registration.waiting) {
            setSwNeedRefresh(true);
          }

          registration.update().catch(() => {});
          swIntervalId = window.setInterval(() => {
            registration.update().catch(() => {});
          }, 30_000);
        },
        onRegisterError() {
          // Version polling continues even if SW registration fails
        },
      });
      updateSWRef.current = updateSW;
    } catch {
      // Ignore SW initialization issues in unsupported contexts
    }

    const initialTimer = window.setTimeout(() => {
      void checkForUpdates();
    }, 1500);

    const pollIntervalId = window.setInterval(() => {
      void checkForUpdates();
    }, 18_000);

    const handleWake = () => {
      if (document.visibilityState === 'hidden') return;
      swRegRef.current?.update().catch(() => {});
      void checkForUpdates();
    };

    window.addEventListener('focus', handleWake);
    window.addEventListener('online', handleWake);
    document.addEventListener('visibilitychange', handleWake);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(pollIntervalId);
      if (swIntervalId !== null) {
        window.clearInterval(swIntervalId);
      }
      window.removeEventListener('focus', handleWake);
      window.removeEventListener('online', handleWake);
      document.removeEventListener('visibilitychange', handleWake);
    };
  }, [checkForUpdates]);

  const hasUpdate = swNeedRefresh || serverHasUpdate;
  const activeUpdateKey = latestVersion
    ? `ver:${latestVersion}`
    : swNeedRefresh
    ? `sw:${currentVersion ?? 'default'}`
    : null;

  useEffect(() => {
    if (!hasUpdate || !activeUpdateKey) return;

    const seenKeys = getSeenUpdateKeys();
    if (seenKeys.includes(activeUpdateKey)) {
      return;
    }

    if (shownThisLoadRef.current) {
      markUpdateKeySeen(activeUpdateKey);
      return;
    }

    shownThisLoadRef.current = true;
    markUpdateKeySeen(activeUpdateKey);
    setVisibleModalKey(activeUpdateKey);
  }, [hasUpdate, activeUpdateKey]);

  const applyUpdate = useCallback(async () => {
    if (isUpdating || typeof window === 'undefined') return;
    setIsUpdating(true);
    if (activeUpdateKey) {
      markUpdateKeySeen(activeUpdateKey);
    }
    setVisibleModalKey(null);

    try {
      await fetch('/api/app-prepare-update', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
      }).catch(() => {});

      if ('caches' in window) {
        const cacheNames = await caches.keys().catch(() => []);
        await Promise.all(cacheNames.map((name) => caches.delete(name).catch(() => false)));
      }

      if (swRegRef.current) {
        await swRegRef.current.update().catch(() => {});
      }

      if (updateSWRef.current && (swNeedRefresh || swRegRef.current?.waiting)) {
        await Promise.race([
          updateSWRef.current(true),
          new Promise<void>((resolve) => {
            window.setTimeout(resolve, 1200);
          }),
        ]).catch(() => {});
      }
    } finally {
      window.location.reload();
    }
  }, [activeUpdateKey, isUpdating, swNeedRefresh]);

  const showUpdateModal = Boolean(visibleModalKey);

  const dismissUpdateModal = useCallback(() => {
    if (activeUpdateKey) {
      markUpdateKeySeen(activeUpdateKey);
    }
    setVisibleModalKey(null);
  }, [activeUpdateKey]);

  return (
    <AppUpdateContext.Provider
      value={{
        hasUpdate,
        isUpdating,
        showUpdateModal,
        currentVersion,
        latestVersion,
        applyUpdate,
        checkForUpdates,
        dismissUpdateModal,
      }}
    >
      {children}
    </AppUpdateContext.Provider>
  );
}

export function useAppUpdate(): AppUpdateContextValue {
  return useContext(AppUpdateContext);
}
