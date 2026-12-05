// Lumen X accounts — thin Supabase Auth/Data client over plain fetch (no SDK, keeps the bundle lean).
// Public values by design: project URL + publishable key are safe to ship in client code.
const SB_URL = 'https://mcgaqaiwaoennzjbkron.supabase.co';
const SB_KEY = 'sb_publishable_OBTnyNKtNU9YKi5Donse9g_0_3Nsc5d';
const SESSION_KEY = 'lumenx_auth_v1';

export interface LxUser { id: string; email: string; name: string; avatar: string; provider: string }
export interface LxSession { accessToken: string; refreshToken: string; expiresAt: number; user: LxUser }
export interface CloudPayload { store?: Record<string, string | null>; updatedAt?: number }

let session: LxSession | null = null;
const listeners = new Set<(s: LxSession | null) => void>();
export function onAuthChange(fn: (s: LxSession | null) => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; }
function emit(): void { for (const fn of listeners) { try { fn(session); } catch { /* noop */ } } }
export function currentSession(): LxSession | null { return session; }

function userFrom(raw: any): LxUser {
  const meta = (raw && raw.user_metadata) || {};
  return {
    id: String(raw.id || ''),
    email: String(raw.email || ''),
    name: String(meta.full_name || meta.name || meta.display_name || ''),
    avatar: String(meta.avatar_url || meta.picture || ''),
    provider: String((raw.app_metadata && raw.app_metadata.provider) || 'email'),
  };
}
function storeSession(s: LxSession | null): void {
  session = s;
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* storage unavailable */ }
  emit();
}
function sessionFromTokenResponse(d: any): LxSession {
  return {
    accessToken: String(d.access_token || ''),
    refreshToken: String(d.refresh_token || ''),
    expiresAt: Date.now() + Number(d.expires_in || 3600) * 1000,
    user: userFrom(d.user || {}),
  };
}
async function authPost(path: string, body: Record<string, unknown>): Promise<any> {
  const r = await fetch(SB_URL + path, {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(String((d && (d.msg || d.message || d.error_description || d.error)) || ('HTTP ' + r.status)));
  return d;
}
export async function signUpEmail(email: string, password: string): Promise<{ needsConfirm: boolean }> {
  const d = await authPost('/auth/v1/signup', { email, password });
  if (d && d.access_token) { storeSession(sessionFromTokenResponse(d)); return { needsConfirm: false }; }
  return { needsConfirm: true };
}
export async function signInEmail(email: string, password: string): Promise<void> {
  const d = await authPost('/auth/v1/token?grant_type=password', { email, password });
  storeSession(sessionFromTokenResponse(d));
}
export function signInOAuth(provider: 'google' | 'facebook'): void {
  const redirect = window.location.origin + window.location.pathname;
  const u = SB_URL + '/auth/v1/authorize?provider=' + provider + '&redirect_to=' + encodeURIComponent(redirect);
  window.location.href = u;
}
export async function sendPasswordReset(email: string): Promise<void> {
  const redirect = window.location.origin + window.location.pathname;
  await authPost('/auth/v1/recover', { email, redirect_to: redirect });
}
export async function setNewPassword(newPassword: string): Promise<void> {
  if (!session) throw new Error('no session');
  const r = await fetch(SB_URL + '/auth/v1/user', {
    method: 'PUT',
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + session.accessToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: newPassword }),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
}
export async function refreshSession(): Promise<boolean> {
  if (!session || !session.refreshToken) return false;
  try {
    const d = await authPost('/auth/v1/token?grant_type=refresh_token', { refresh_token: session.refreshToken });
    storeSession(sessionFromTokenResponse(d));
    return true;
  } catch { storeSession(null); return false; }
}
export async function ensureFresh(): Promise<LxSession | null> {
  if (!session) return null;
  if (Date.now() > session.expiresAt - 60000) { const ok = await refreshSession(); return ok ? session : null; }
  return session;
}
export async function signOut(): Promise<void> {
  const s = session;
  storeSession(null);
  if (s) {
    try {
      await fetch(SB_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + s.accessToken } });
    } catch { /* already cleared locally */ }
  }
}
// Call once at app start: restores the saved session and consumes an OAuth/recovery redirect hash.
export async function initAuth(): Promise<void> {
  try {
    const h = window.location.hash || '';
    if (h.indexOf('access_token=') >= 0) {
      const p = new URLSearchParams(h.replace(/^#/, ''));
      const at = p.get('access_token'); const rt = p.get('refresh_token');
      if (at && rt) {
        const tmp: LxSession = { accessToken: at, refreshToken: rt, expiresAt: Date.now() + Number(p.get('expires_in') || 3600) * 1000, user: { id: '', email: '', name: '', avatar: '', provider: '' } };
        session = tmp;
        const r = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + at } });
        if (r.ok) { const u = await r.json(); tmp.user = userFrom(u); }
        storeSession(tmp);
      }
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* noop */ }
      return;
    }
  } catch { /* fall through to stored session */ }
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) { session = JSON.parse(raw) as LxSession; emit(); }
  } catch { session = null; }
  if (session) { void ensureFresh(); }
}
// ---- Cloud data sync (table public.user_data: user_id uuid PK, payload jsonb, updated_at timestamptz; RLS: own row only) ----
export async function pullCloud(): Promise<CloudPayload | null> {
  const s = await ensureFresh(); if (!s) return null;
  const r = await fetch(SB_URL + '/rest/v1/user_data?user_id=eq.' + encodeURIComponent(s.user.id) + '&select=payload', {
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + s.accessToken },
  });
  if (!r.ok) return null;
  const rows = await r.json().catch(() => []);
  if (Array.isArray(rows) && rows.length && rows[0].payload) return rows[0].payload as CloudPayload;
  return null;
}
export async function pushCloud(payload: CloudPayload): Promise<boolean> {
  const s = await ensureFresh(); if (!s) return false;
  const r = await fetch(SB_URL + '/rest/v1/user_data', {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + s.accessToken, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({ user_id: s.user.id, payload, updated_at: new Date().toISOString() }),
  });
  return r.ok;
}
