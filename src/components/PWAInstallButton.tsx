import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Monitor,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'icon' | 'pill' | 'block';
  enableLaunchBanner?: boolean;
  className?: string;
}

type InstallStage = 'idle' | 'downloading' | 'installing' | 'installed';
type GuideMode = 'embedded' | 'ios' | 'open-app' | 'browser-hint';

export function PWAInstallButton({
  variant = 'pill',
  enableLaunchBanner = false,
  className = '',
}: PWAInstallButtonProps) {
  const {
    isInstallable,
    isStandalone,
    isInstalled,
    isIOS,
    isMobile,
    isEmbedded,
    waitForPrompt,
    install,
  } = usePWAInstall();
  const [stage, setStage] = useState<InstallStage>('idle');
  const [progress, setProgress] = useState(0);
  const [showGuide, setShowGuide] = useState(false);
  const [guideMode, setGuideMode] = useState<GuideMode>('browser-hint');
  const [showUrlInstallBanner, setShowUrlInstallBanner] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const shouldHandleLaunchBanner = enableLaunchBanner || variant === 'header';

  useEffect(() => {
    if (!shouldHandleLaunchBanner || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('install') === '1' && !isEmbedded && !isStandalone) {
      setShowUrlInstallBanner(true);
    }
  }, [shouldHandleLaunchBanner, isEmbedded, isStandalone]);

  useEffect(() => {
    if (isInstalled && showUrlInstallBanner) {
      setShowUrlInstallBanner(false);
    }
  }, [isInstalled, showUrlInstallBanner]);

  // Hide install button when already running inside the installed standalone app window
  if (isStandalone && stage !== 'installed') {
    return null;
  }

  const standaloneUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '/';
  const installLaunchUrl = `${standaloneUrl}?install=1`;

  const runDirectInstall = async () => {
    if (stage === 'downloading' || stage === 'installing') return;

    setStage('downloading');
    setProgress(25);

    const promptPromise = waitForPrompt(isInstallable ? 20 : 1400);

    await new Promise<void>((resolve) => {
      let current = 25;
      let resolved = false;
      let readyEvent: Awaited<typeof promptPromise> | undefined;

      promptPromise.then((evt) => {
        readyEvent = evt;
      });

      timerRef.current = window.setInterval(() => {
        const step = readyEvent ? 32 : current < 88 ? 14 : 2;
        current = Math.min(readyEvent ? 100 : 94, current + step);
        setProgress(current);

        if (current >= 100 || (readyEvent !== undefined && readyEvent === null && current >= 94)) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          if (!resolved) {
            resolved = true;
            resolve();
          }
        }
      }, 80);

      promptPromise.then((evt) => {
        if (evt && current >= 70) {
          setProgress(100);
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          if (!resolved) {
            resolved = true;
            resolve();
          }
        }
      });
    });

    const promptEvent = await promptPromise;
    if (!promptEvent) {
      setStage('idle');
      setProgress(0);
      setGuideMode(
        isIOS
          ? 'ios'
          : isEmbedded
          ? 'embedded'
          : isInstalled
          ? 'open-app'
          : 'browser-hint'
      );
      setShowGuide(true);
      return;
    }

    setProgress(100);
    setStage('installing');
    const outcome = await install(promptEvent);

    if (outcome === 'accepted') {
      setStage('installed');
      window.setTimeout(() => {
        setStage('idle');
        setProgress(0);
      }, 2200);
      return;
    }

    setStage('idle');
    setProgress(0);
    if (outcome === 'unavailable') {
      setGuideMode(isEmbedded ? 'embedded' : 'browser-hint');
      setShowGuide(true);
    }
  };

  const handleClick = async () => {
    if (isIOS) {
      setGuideMode('ios');
      setShowGuide(true);
      return;
    }

    if (isEmbedded && !isInstallable) {
      setGuideMode('embedded');
      setShowGuide(true);
      return;
    }

    if (isInstalled && !isInstallable) {
      setGuideMode('open-app');
      setShowGuide(true);
      return;
    }

    await runDirectInstall();
  };

  const handleCopyInstallLink = async () => {
    try {
      await navigator.clipboard.writeText(installLaunchUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const showOpenAppState = isInstalled && !isInstallable && stage === 'idle';

  const renderLabel = () => {
    if (stage === 'downloading') {
      return `Downloading ${progress}%`;
    }
    if (stage === 'installing') {
      return 'Installing...';
    }
    if (stage === 'installed') {
      return 'Installed';
    }
    if (showOpenAppState) {
      return 'Open TabaniCare';
    }
    return variant === 'block' ? 'Install App (Phone / PC)' : 'Install App';
  };

  const renderIcon = () => {
    if (stage === 'downloading' || stage === 'installing') {
      return <Loader2 className="w-4 h-4 shrink-0 animate-spin" />;
    }
    if (stage === 'installed') {
      return <CheckCircle2 className="w-4 h-4 shrink-0" />;
    }
    if (showOpenAppState) {
      return <ExternalLink className="w-4 h-4 shrink-0" />;
    }
    return <Download className="w-4 h-4 shrink-0" />;
  };

  return (
    <>
      {variant === 'icon' && (
        <button
          type="button"
          onClick={handleClick}
          disabled={stage === 'downloading' || stage === 'installing'}
          title={
            stage === 'downloading'
              ? `Downloading ${progress}%`
              : stage === 'installing'
              ? 'Installing...'
              : showOpenAppState
              ? 'Open Dr. Saleem Tabani App'
              : 'Install App on Phone or PC'
          }
          aria-label={
            stage === 'downloading'
              ? `Downloading ${progress}%`
              : stage === 'installing'
              ? 'Installing app'
              : showOpenAppState
              ? 'Open TabaniCare App'
              : 'Install App'
          }
          className={`rounded-full border ${
            showOpenAppState
              ? 'border-[#1D7A43]/30 bg-[#E8F4EC] text-[#1D7A43] hover:border-[#1D7A43] hover:bg-[#1D7A43] hover:text-white'
              : 'border-[#DCE3DD] bg-white text-[#1D3729] hover:border-[#1D3729] hover:bg-[#1D3729] hover:text-white'
          } flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-wait ${className || 'w-10 h-10'}`}
        >
          {renderIcon()}
        </button>
      )}

      {showUrlInstallBanner && shouldHandleLaunchBanner && !isInstalled && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-[360px] z-[60] rounded-2xl bg-[#1D3729] text-white p-4 shadow-2xl border border-white/15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="TabaniCare"
              className="w-10 h-10 rounded-full shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold truncate">Install TabaniCare App</p>
              <p className="text-[11.5px] text-[#C8DACF] truncate">Tap to install with clinic logo</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={async () => {
                setShowUrlInstallBanner(false);
                await handleClick();
              }}
              className="px-3.5 py-2 rounded-full bg-white text-[#1D3729] hover:bg-[#EAF1EC] text-[12.5px] font-bold cursor-pointer whitespace-nowrap"
            >
              Install Now
            </button>
            <button
              type="button"
              onClick={() => setShowUrlInstallBanner(false)}
              aria-label="Dismiss"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {variant === 'header' && (
        <button
          type="button"
          onClick={handleClick}
          disabled={stage === 'downloading' || stage === 'installing'}
          className={`relative overflow-hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full ${
            showOpenAppState
              ? 'bg-[#1D7A43] hover:bg-[#166235]'
              : 'bg-[#1D3729] hover:bg-[#14271D]'
          } text-white text-[13px] xl:text-[13.5px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_16px_-8px_rgba(29,55,41,0.55)] disabled:cursor-wait ${className}`}
        >
          {stage === 'downloading' && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-[#2E7D4F] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-1.5 tabular-nums">
            {renderIcon()}
            <span>{renderLabel()}</span>
          </span>
        </button>
      )}

      {variant === 'pill' && (
        <button
          type="button"
          onClick={handleClick}
          disabled={stage === 'downloading' || stage === 'installing'}
          className={`relative overflow-hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full ${
            showOpenAppState
              ? 'bg-[#1D7A43] hover:bg-[#166235]'
              : 'bg-[#1D3729] hover:bg-[#14271D]'
          } text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait ${className}`}
        >
          {stage === 'downloading' && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-[#2E7D4F] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-2 tabular-nums">
            {renderIcon()}
            <span>{renderLabel()}</span>
          </span>
        </button>
      )}

      {variant === 'block' && (
        <button
          type="button"
          onClick={handleClick}
          disabled={stage === 'downloading' || stage === 'installing'}
          className={`relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full ${
            showOpenAppState
              ? 'bg-[#1D7A43] hover:bg-[#166235]'
              : 'bg-[#1D3729] hover:bg-[#14271D]'
          } text-white text-[14.5px] font-semibold transition-colors cursor-pointer disabled:cursor-wait ${className}`}
        >
          {stage === 'downloading' && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 bg-[#2E7D4F] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-2 tabular-nums">
            {renderIcon()}
            <span>{renderLabel()}</span>
          </span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0F1813]/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm max-h-[92vh] overflow-y-auto rounded-[28px] bg-white border border-[#DCE3DD] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1D3729] text-white px-6 py-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/pwa-192x192.png"
                  alt="Dr. Saleem Tabani Clinic App Icon"
                  className="w-12 h-12 rounded-full shrink-0 object-contain shadow-sm"
                />
                <div className="min-w-0">
                  <h2
                    id="pwa-install-guide-title"
                    className="text-[17px] font-bold leading-tight truncate"
                  >
                    Dr. Saleem Tabani
                  </h2>
                  <p className="text-[12px] text-[#C8DACF]">
                    TabaniCare App · Phone &amp; PC
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install dialog"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {guideMode === 'embedded' ? (
                <div className="space-y-3">
                  <p className="text-[13.5px] text-[#4C5C52] leading-relaxed">
                    Browser security blocks direct app installation inside a preview window. Open this website in its own Chrome/Edge tab to install directly with one click:
                  </p>
                  <a
                    href={installLaunchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowGuide(false)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>Open &amp; Install App</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyInstallLink}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#DCE3DD] bg-[#F6F8F6] hover:bg-[#EAF1EC] text-[#1D3729] text-[13.5px] font-semibold transition-colors cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 shrink-0 text-[#1D7A43]" />
                        <span>Link Copied — Paste in Chrome</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" />
                        <span>Copy App Link for Chrome</span>
                      </>
                    )}
                  </button>
                </div>
              ) : guideMode === 'ios' ? (
                <div className="rounded-2xl border border-[#1D3729]/20 bg-[#F1F6F2] p-4">
                  <div className="flex items-center gap-2 text-[14px] font-bold text-[#0F1813] mb-2">
                    <Smartphone className="w-4 h-4 text-[#1D3729]" />
                    <span>Install on iPhone / iPad</span>
                  </div>
                  <ol className="space-y-1.5 text-[13.5px] text-[#4C5C52] leading-relaxed list-decimal list-inside">
                    <li>
                      Tap{' '}
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1D3729]">
                        Share <Share2 className="w-3.5 h-3.5" />
                      </span>{' '}
                      in Safari.
                    </li>
                    <li>
                      Tap{' '}
                      <strong className="text-[#0F1813]">
                        Add to Home Screen
                      </strong>
                      .
                    </li>
                    <li>
                      Tap <strong className="text-[#0F1813]">Add</strong>.
                    </li>
                  </ol>
                </div>
              ) : guideMode === 'open-app' ? (
                <div className="rounded-2xl border border-[#1D3729]/20 bg-[#F1F6F2] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[14px] font-bold text-[#0F1813]">
                    <CheckCircle2 className="w-4 h-4 text-[#1D7A43]" />
                    <span>TabaniCare App is Installed</span>
                  </div>
                  <p className="text-[13.5px] text-[#4C5C52] leading-relaxed">
                    {isMobile
                      ? 'Open TabaniCare directly from your Phone Home Screen.'
                      : 'Click "Open tab in app" on the right side of Chrome’s address bar, or open TabaniCare from your Desktop / Start Menu.'}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#1D3729]/20 bg-[#F1F6F2] p-4">
                  <div className="flex items-center gap-2 text-[14px] font-bold text-[#0F1813] mb-2">
                    {isMobile ? (
                      <Smartphone className="w-4 h-4 text-[#1D3729]" />
                    ) : (
                      <Monitor className="w-4 h-4 text-[#1D3729]" />
                    )}
                    <span>
                      {isMobile ? 'Install on Android' : 'Install on PC'}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-[#4C5C52] leading-relaxed">
                    {isMobile
                      ? 'Tap Chrome menu (⋮) at the top-right and tap Install app.'
                      : 'Click the Install icon on the right side of Chrome or Edge’s address bar to finish installing.'}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full py-2.5 rounded-full border border-[#DCE3DD] text-[#35463C] hover:bg-[#F1F5F2] text-[13.5px] font-semibold transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
