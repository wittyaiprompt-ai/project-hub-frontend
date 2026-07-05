const HEALTH_URL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/health`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isProduction = () =>
  typeof window !== 'undefined' &&
  !window.location.hostname.includes('localhost');

let wakePromise = null;

async function pingHealth() {
  const res = await fetch(HEALTH_URL, {
    method: 'GET',
    cache: 'no-store',
  });

  if (res.ok) return true;
  if (res.status === 503) return true;
  return false;
}

async function wakeWithRetry(maxAttempts = 6) {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      if (await pingHealth()) return true;
    } catch {
      // Backend asleep or cold-starting on Render free tier
    }

    if (attempt < maxAttempts - 1) {
      await sleep(2000 + attempt * 1500);
    }
  }

  return false;
}

export async function ensureBackendReady() {
  if (!isProduction()) return true;

  if (!wakePromise) {
    wakePromise = wakeWithRetry();
  }

  return wakePromise;
}

export function resetBackendWake() {
  wakePromise = null;
}
