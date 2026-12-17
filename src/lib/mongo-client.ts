import type { UserProfile } from '@/lib/memora-store';

export interface MongoAuthSession {
  access_token: string;
  user: UserProfile;
}

type AuthListener = (event: 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED', session: MongoAuthSession | null) => void;

const TOKEN_STORAGE_KEY = 'memora_auth_token_v1';

const listeners = new Set<AuthListener>();
let cachedSession: MongoAuthSession | null | undefined;
let sessionPromise: Promise<{ session: MongoAuthSession | null }> | null = null;

export function getStoredAccessToken(): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredAccessToken(token: string | null) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function emitAuth(
  event: 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED',
  session: MongoAuthSession | null
) {
  cachedSession = session;
  for (const listener of listeners) {
    try {
      listener(event, session);
    } catch (error) {
      console.error('Auth state listener error:', error);
    }
  }
}

export function onMongoAuthStateChange(listener: AuthListener): { unsubscribe: () => void } {
  listeners.add(listener);
  return {
    unsubscribe: () => {
      listeners.delete(listener);
    },
  };
}

export async function getMongoSession(): Promise<{ session: MongoAuthSession | null }> {
  if (typeof window === 'undefined') return { session: null };
  const token = getStoredAccessToken();
  if (!token) {
    cachedSession = null;
    return { session: null };
  }

  if (sessionPromise) return sessionPromise;

  sessionPromise = (async () => {
    try {
      const response = await fetch('/api/auth/session', {
        headers: { authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        if (response.status === 401) {
          setStoredAccessToken(null);
          cachedSession = null;
          return { session: null };
        }
        throw new Error('Unable to verify your account session right now.');
      }
      const data = (await response.json()) as { session?: MongoAuthSession | null };
      if (!data.session) {
        setStoredAccessToken(null);
        cachedSession = null;
        return { session: null };
      }
      cachedSession = data.session;
      return { session: data.session };
    } finally {
      sessionPromise = null;
    }
  })();

  return sessionPromise;
}

export async function signUpWithMongo(params: {
  email: string;
  password: string;
  displayName: string;
  referralCode?: string;
}): Promise<MongoAuthSession> {
  const response = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(params),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    session?: MongoAuthSession;
  };
  if (!response.ok || !payload.session) {
    throw new Error(payload.error || 'Unable to create your account.');
  }

  setStoredAccessToken(payload.session.access_token);
  emitAuth('SIGNED_IN', payload.session);
  return payload.session;
}

export async function signInWithMongo(params: {
  email: string;
  password: string;
}): Promise<MongoAuthSession> {
  const response = await fetch('/api/auth/signin', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(params),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    session?: MongoAuthSession;
  };
  if (!response.ok || !payload.session) {
    throw new Error(payload.error || 'Invalid email or password.');
  }

  setStoredAccessToken(payload.session.access_token);
  emitAuth('SIGNED_IN', payload.session);
  return payload.session;
}

export async function signOutWithMongo(): Promise<void> {
  const token = getStoredAccessToken();
  setStoredAccessToken(null);
  if (token) {
    await fetch('/api/auth/signout', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
    }).catch(() => undefined);
  }
  emitAuth('SIGNED_OUT', null);
}

export async function resetPasswordWithMongo(email: string): Promise<string> {
  const response = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    message?: string;
  };
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to process password reset.');
  }
  return payload.message || 'Password recovery request submitted.';
}

export async function uploadMediaFileToMongo(file: File, ownerId?: string): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Unable to read image file.'));
    };
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });

  const token = getStoredAccessToken();
  const response = await fetch('/api/media', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ dataUrl, ...(ownerId ? { ownerId } : {}) }),
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string; url?: string };
  if (!response.ok || !payload.url) {
    throw new Error(payload.error || 'Unable to upload image to MongoDB.');
  }
  return payload.url;
}

export async function updateProfileWithMongo(params: {
  displayName: string;
  phoneNumber?: string;
  bio?: string;
  avatarUrl?: string;
}): Promise<UserProfile> {
  const token = getStoredAccessToken();
  if (!token) {
    throw new Error('Sign in again before updating your profile.');
  }

  const response = await fetch('/api/auth/profile', {
    method: 'PATCH',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    user?: UserProfile;
  };
  if (!response.ok || !payload.user) {
    throw new Error(payload.error || 'Unable to update your profile.');
  }

  if (cachedSession) {
    emitAuth('TOKEN_REFRESHED', {
      access_token: cachedSession.access_token,
      user: payload.user,
    });
  }
  return payload.user;
}

export async function refreshMongoProfile(): Promise<UserProfile | null> {
  const { session } = await getMongoSession();
  return session?.user ?? null;
}
