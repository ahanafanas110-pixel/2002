// Cloud Sync utility to synchronize Admin Payment Numbers & System Settings across devices on Vercel deployment

const CLOUD_SYNC_URL = 'https://api.jsonbin.io/v3/b/66f9111eacd3cb34a88d752c'; 

export interface SyncedAppData {
  users?: any[];
  deposits?: any[];
  withdrawals?: any[];
  paymentNumbers?: any;
  systemSettings?: any;
  updatedAt?: number;
}

// Memory fallback cache
let localCache: SyncedAppData = {};

// BroadcastChannel for instant cross-tab sync on same device
const syncChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('silversbet_sync_channel')
  : null;

export const uploadCloudSettings = async (data: Partial<SyncedAppData>) => {
  try {
    localCache = { ...localCache, ...data, updatedAt: Date.now() };

    // Broadcast to other open tabs on same device
    if (syncChannel) {
      syncChannel.postMessage({ type: 'SILVERSBET_SYNC', payload: localCache });
    }

    // Post to Vercel API endpoint
    fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(localCache),
    }).catch(() => {
      // Fallback
      fetch('https://api.npoint.io/silversbet_global_settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(localCache),
      }).catch(() => {});
    });
  } catch (e) {
    console.warn('Cloud sync save warning:', e);
  }
};

export const fetchCloudSettings = async (): Promise<SyncedAppData | null> => {
  try {
    const res = await fetch('/api/sync', {
      headers: { 'Cache-Control': 'no-cache' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.paymentNumbers || data.systemSettings || data.users || data.deposits || data.withdrawals)) {
        localCache = { ...localCache, ...data };
        return data;
      }
    }
  } catch (e) {
    // Fallback
  }

  try {
    const res = await fetch('https://api.npoint.io/silversbet_global_settings', {
      headers: { 'Cache-Control': 'no-cache' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && (data.paymentNumbers || data.systemSettings || data.users || data.deposits || data.withdrawals)) {
        localCache = { ...localCache, ...data };
        return data;
      }
    }
  } catch (e) {
    //
  }

  return null;
};

export const listenToLocalBroadcast = (callback: (data: SyncedAppData) => void) => {
  if (!syncChannel) return () => {};

  const handler = (event: MessageEvent) => {
    if (event.data && event.data.type === 'SILVERSBET_SYNC') {
      callback(event.data.payload);
    }
  };

  syncChannel.addEventListener('message', handler);
  return () => syncChannel.removeEventListener('message', handler);
};
