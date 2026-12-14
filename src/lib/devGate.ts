export interface GateCheckInput {
  hostname: string;
  hasDevSession: boolean;
  launchIso: string;
  nowMs?: number;
}

const DEV_SESSION_KEY = 'cal28_dev_unlocked_v1';

export function shouldShowCountdown({
  hostname,
  hasDevSession,
  launchIso,
  nowMs = Date.now(),
}: GateCheckInput): boolean {
  // Always allow full dashboard on localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return false;
  }

  // Dev unlocked via ?dev=key
  if (hasDevSession) {
    return false;
  }

  // After launch date (2027-01-01), open for everyone
  const launchMs = new Date(launchIso).getTime();
  if (nowMs >= launchMs) {
    return false;
  }

  return true;
}

export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function resolveDevSession(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (window.sessionStorage.getItem(DEV_SESSION_KEY) === 'true') {
    return true;
  }

  const params = new URLSearchParams(window.location.search);
  const devParam = params.get('dev');
  const expectedHash = process.env.NEXT_PUBLIC_DEV_HASH;

  if (devParam && expectedHash) {
    const actualHash = await sha256Hex(devParam);
    if (actualHash === expectedHash.toLowerCase()) {
      window.sessionStorage.setItem(DEV_SESSION_KEY, 'true');
      return true;
    }
  }

  return false;
}
