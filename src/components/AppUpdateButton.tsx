import { RefreshCw } from 'lucide-react';
import { useAppUpdate } from '../context/AppUpdateContext';

interface AppUpdateButtonProps {
  variant?: 'header' | 'compact' | 'pill' | 'block';
  className?: string;
}

export function AppUpdateButton({
  variant = 'header',
  className = '',
}: AppUpdateButtonProps) {
  const { hasUpdate, isUpdating, applyUpdate } = useAppUpdate();

  if (!hasUpdate) {
    return null;
  }

  const label = isUpdating
    ? 'Updating...'
    : variant === 'block' || variant === 'pill'
    ? 'Update App'
    : 'Update';

  const handleClick = () => {
    void applyUpdate();
  };

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isUpdating}
        title="New clinic update available — click to refresh"
        aria-label={isUpdating ? 'Updating app' : 'Update app'}
        className={`inline-flex items-center gap-1 px-2.5 py-2 sm:px-3 rounded-full bg-[#1D7A43] hover:bg-[#166235] text-white text-[12px] sm:text-[12.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait ${className}`}
      >
        <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === 'block') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isUpdating}
        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1D7A43] hover:bg-[#166235] text-white text-[14.5px] font-semibold transition-colors cursor-pointer disabled:cursor-wait ${className}`}
      >
        <RefreshCw className={`w-4 h-4 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isUpdating}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1D7A43] hover:bg-[#166235] text-white text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait ${className}`}
      >
        <RefreshCw className={`w-4 h-4 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isUpdating}
      title="New clinic update available — click to apply latest changes"
      aria-label={isUpdating ? 'Updating app' : 'Update app'}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#1D7A43] hover:bg-[#166235] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait ${className}`}
    >
      <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
      <span>{label}</span>
    </button>
  );
}
