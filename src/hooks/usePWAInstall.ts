import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface RelatedApp {
  platform: string;
  url?: string;
  id?: string;
}

declare global {
  interface Window {
    __pwaInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

const INSTALLED_STORAGE_KEY = 'tabanicare_pwa_installed';

function readInstalledStorage(): boolean {
  try {
    return localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeInstalledStorage(installed: boolean) {
  try {
    if (installed) {
      localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
    } else {
      localStorage.removeItem(INSTALLED_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => (typeof window !== 'undefined' ? window.__pwaInstallPrompt ?? null : null)
  );
  const [isStandalone, setIsStandalone] = useState(false);
  const [hasInstalledApp, setHasInstalledApp] = useState<boolean>(() =>
    typeof window !== 'undefined' ? readInstalledStorage() : false
  );
  const [isIOS, setIsIOS] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isEmbedded, setIsEmbedded] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const checkStandalone = () => {
      const standalone =
        mediaQuery.matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsStandalone(standalone);
      if (standalone) {
        setHasInstalledApp(true);
        writeInstalledStorage(true);
      }
    };
    checkStandalone();

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
    setIsMobile(/android|iphone|ipad|ipod|mobile/.test(ua));

    try {
      setIsEmbedded(window.self !== window.top);
    } catch {
      setIsEmbedded(true);
    }

    if (window.__pwaInstallPrompt) {
      setDeferredPrompt(window.__pwaInstallPrompt);
      setHasInstalledApp(false);
      writeInstalledStorage(false);
    }

    const navWithRelated = window.navigator as Navigator & {
      getInstalledRelatedApps?: () => Promise<RelatedApp[]>;
    };
    if (typeof navWithRelated.getInstalledRelatedApps === 'function') {
      navWithRelated
        .getInstalledRelatedApps()
        .then((apps) => {
          if (apps && apps.length > 0) {
            setHasInstalledApp(true);
            writeInstalledStorage(true);
          }
        })
        .catch(() => {});
    }

    const syncPrompt = () => {
      const prompt = window.__pwaInstallPrompt ?? null;
      setDeferredPrompt(prompt);
      if (prompt) {
        setHasInstalledApp(false);
        writeInstalledStorage(false);
      }
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__pwaInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      setHasInstalledApp(false);
      writeInstalledStorage(false);
    };

    const handleAppInstalled = () => {
      window.__pwaInstallPrompt = null;
      setDeferredPrompt(null);
      setHasInstalledApp(true);
      writeInstalledStorage(true);
    };

    mediaQuery.addEventListener?.('change', checkStandalone);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('pwa-prompt-ready', syncPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('pwa-installed', handleAppInstalled);

    return () => {
      mediaQuery.removeEventListener?.('change', checkStandalone);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('pwa-prompt-ready', syncPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('pwa-installed', handleAppInstalled);
    };
  }, []);

  const waitForPrompt = useCallback((timeoutMs = 1500): Promise<BeforeInstallPromptEvent | null> => {
    const existing = deferredPrompt || window.__pwaInstallPrompt || null;
    if (existing) {
      return Promise.resolve(existing);
    }

    return new Promise((resolve) => {
      let settled = false;
      const finish = (evt: BeforeInstallPromptEvent | null) => {
        if (settled) return;
        settled = true;
        window.removeEventListener('pwa-prompt-ready', onReady);
        window.clearInterval(pollTimer);
        window.clearTimeout(timeoutTimer);
        resolve(evt);
      };

      const onReady = () => {
        const prompt = window.__pwaInstallPrompt ?? null;
        if (prompt) {
          setDeferredPrompt(prompt);
          finish(prompt);
        }
      };

      window.addEventListener('pwa-prompt-ready', onReady);

      const pollTimer = window.setInterval(() => {
        if (window.__pwaInstallPrompt) {
          setDeferredPrompt(window.__pwaInstallPrompt);
          finish(window.__pwaInstallPrompt);
        }
      }, 50);

      const timeoutTimer = window.setTimeout(() => {
        finish(window.__pwaInstallPrompt ?? null);
      }, timeoutMs);
    });
  }, [deferredPrompt]);

  const install = useCallback(async (promptOverride?: BeforeInstallPromptEvent | null): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const event = promptOverride || deferredPrompt || window.__pwaInstallPrompt || null;
    if (!event) return 'unavailable';
    try {
      await event.prompt();
      const { outcome } = await event.userChoice;
      window.__pwaInstallPrompt = null;
      setDeferredPrompt(null);
      if (outcome === 'accepted') {
        setHasInstalledApp(true);
        writeInstalledStorage(true);
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isStandalone,
    isInstalled: isStandalone || hasInstalledApp,
    isIOS,
    isMobile,
    isEmbedded,
    waitForPrompt,
    install,
  };
}
