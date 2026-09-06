import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { brokeredPreviewStorage } from '@/integrations/supabase/previewAuthStorage';
import { getDeviceId } from './deviceId';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const SIG_KEY = 'weedvision_device_sig';

let cachedSignature: string | null = null;
let signaturePromise: Promise<string | null> | null = null;

try {
  cachedSignature = localStorage.getItem(SIG_KEY);
} catch {
  cachedSignature = null;
}

// Fetch a server-issued HMAC signature that cryptographically binds this
// browser's device ID to our backend. Without it, RLS policies deny access.
async function getDeviceSignature(): Promise<string | null> {
  if (cachedSignature) return cachedSignature;
  if (!signaturePromise) {
    signaturePromise = (async () => {
      try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/device-identity`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: ANON_KEY,
          },
          body: JSON.stringify({ device_id: getDeviceId() }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (typeof data?.signature === 'string' && data.signature.length > 0) {
          cachedSignature = data.signature;
          try {
            localStorage.setItem(SIG_KEY, cachedSignature);
          } catch {
            // storage unavailable; signature still cached in memory
          }
          return cachedSignature;
        }
        return null;
      } catch {
        return null;
      } finally {
        signaturePromise = null;
      }
    })();
  }
  return signaturePromise;
}

// Custom fetch that injects the signed device identity headers on every request.
async function deviceFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const signature = await getDeviceSignature();
  const headers = new Headers(init?.headers);
  headers.set('x-device-id', getDeviceId());
  if (signature) {
    headers.set('x-device-signature', signature);
  }
  return fetch(input, { ...init, headers });
}

// Device-scoped Supabase client.
// Sends the stable per-browser device ID plus its server-issued signature as
// headers on every request so that Row Level Security policies can restrict
// rows to the owning device only.
export const deviceSupabase = createClient<Database>(SUPABASE_URL, ANON_KEY, {
  auth: {
    storage: brokeredPreviewStorage(),
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    fetch: deviceFetch,
  },
});
