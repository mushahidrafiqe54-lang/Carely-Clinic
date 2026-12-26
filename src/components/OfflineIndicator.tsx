import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto max-w-[calc(100vw-2rem)] z-50 inline-flex items-center justify-center sm:justify-start gap-2 rounded-full bg-[#1D3729] text-white px-4 py-2 text-[12px] sm:text-[12.5px] font-semibold shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E9C46A]" />
      <span>Offline mode — showing saved clinic info</span>
    </div>
  );
}
