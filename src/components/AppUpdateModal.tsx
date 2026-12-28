import { RefreshCw, Sparkles, X } from 'lucide-react';
import { useAppUpdate } from '../context/AppUpdateContext';

function formatVersionTag(version: string | null, fallback: string): string {
  if (!version) return fallback;
  const clean = version.trim();
  if (clean.length <= 10) return clean;
  return clean.slice(0, 9);
}

export function AppUpdateModal() {
  const {
    showUpdateModal,
    isUpdating,
    currentVersion,
    latestVersion,
    applyUpdate,
    dismissUpdateModal,
  } = useAppUpdate();

  if (!showUpdateModal) {
    return null;
  }

  const fromTag = formatVersionTag(currentVersion, 'Current');
  const toTag = formatVersionTag(latestVersion, 'Latest');

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F1813]/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-update-modal-title"
      onClick={dismissUpdateModal}
    >
      <div
        className="w-full max-w-[440px] rounded-[24px] bg-white border border-[#DCE3DD] shadow-[0_28px_60px_-15px_rgba(15,24,19,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Forest Green Banner matching Clinic Theme */}
        <div className="bg-[#1D3729] text-white px-6 py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-[#F5C518] text-[#1D3729] flex items-center justify-center shrink-0 shadow-sm">
                <Sparkles className="w-6 h-6" strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <h2
                  id="app-update-modal-title"
                  className="text-[18px] sm:text-[19px] font-bold leading-tight text-white"
                >
                  New Update Available!
                </h2>
                <p className="text-[12.5px] sm:text-[13px] text-[#C8DACF] mt-0.5">
                  A new version of Dr. Saleem Tabani Clinic is ready.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissUpdateModal}
              aria-label="Close update notice"
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/25 text-[12px] font-semibold text-white tabular-nums">
            <span>{fromTag}</span>
            <span aria-hidden="true">→</span>
            <span>{toTag}</span>
          </div>
        </div>

        {/* Clean White Body & Actions */}
        <div className="p-6 bg-white">
          <p className="text-[14px] leading-[1.65] text-[#4C5C52] mb-6">
            Install the latest improvements, faster speed, and newly added updates right away without reinstalling the app.
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void applyUpdate()}
              disabled={isUpdating}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold transition-colors cursor-pointer disabled:cursor-wait shadow-[0_8px_20px_-8px_rgba(29,55,41,0.5)]"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
              <span>{isUpdating ? 'Updating...' : 'Update Now'}</span>
            </button>
            <button
              type="button"
              onClick={dismissUpdateModal}
              disabled={isUpdating}
              className="px-5 py-3 rounded-xl border border-[#DCE3DD] bg-white hover:bg-[#F3F6F4] text-[#35463C] text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
