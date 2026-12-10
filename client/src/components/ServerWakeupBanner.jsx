import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import apiClient from '../api/client';

export default function ServerWakeupBanner() {
  const [status, setStatus] = useState('waking'); // 'waking' | 'ready' | 'error'

  const checkHealth = useCallback(async () => {
    setStatus('waking');
    try {
      await apiClient.get('/health', { timeout: 65000 });
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  if (status === 'ready') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-dusty border-b border-burgundy/30 text-ink px-4 py-2.5 text-xs sm:text-sm font-medium"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-3 text-center">
        {status === 'waking' ? (
          <>
            <Loader2 className="w-4 h-4 text-burgundy animate-spin shrink-0" aria-hidden="true" />
            <span>Waking up the server, this can take up to a minute...</span>
          </>
        ) : (
          <>
            <span>Could not reach the backend server yet. It may still be starting up.</span>
            <button
              type="button"
              onClick={checkHealth}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-burgundy text-creme text-xs font-semibold hover:bg-burgundy/90 transition-colors"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              Retry
            </button>
          </>
        )}
      </div>
    </div>
  );
}
