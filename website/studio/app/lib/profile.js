/**
 * profile.js — who the Studio's front door recognises on this device.
 *
 * After a Google sign-in the server hands over a small profile (her name,
 * her picture as a data: URL, and Google's opaque id for the account; see
 * server/gate.js). It is kept here, in this browser only, for three things:
 *
 *   - her picture next to her name and her own comments;
 *   - the door greeting her by name the next time ("Welcome back, …");
 *   - that id, which lets Google skip its account chooser, so coming back
 *     is one click.
 *
 * It outlives signing out on purpose — that is what makes coming back one
 * click — and lives where the session lives: localStorage with "Stay signed
 * in", this tab's sessionStorage without (a shared computer keeps nothing).
 * "Use a different account" on the door forgets it. Her address is not in
 * it.
 */
const PROFILE_KEY = 'neoflix-studio-profile';
const WELCOMED_KEY = 'neoflix-studio-welcomed';
const PICTURE_RE = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;

const store = (kind) => {
  try {
    return globalThis[kind] || null;
  } catch {
    return null;
  }
};

/** Only what we expect, in the shapes we expect: this is read back from storage anyone on the device can edit. */
export function cleanProfile(p) {
  if (!p || typeof p !== 'object' || typeof p.name !== 'string' || !p.name.trim()) return null;
  return {
    name: p.name.trim().slice(0, 80),
    picture: typeof p.picture === 'string' && p.picture.length < 120000 && PICTURE_RE.test(p.picture) ? p.picture : null,
    hint: typeof p.hint === 'string' && /^\d{6,40}$/.test(p.hint) ? p.hint : null,
  };
}

export function saveProfile(profile, { remember = false } = {}) {
  const clean = cleanProfile(profile);
  forgetProfile();
  if (!clean) return null;
  try {
    store(remember ? 'localStorage' : 'sessionStorage')?.setItem(PROFILE_KEY, JSON.stringify(clean));
  } catch {
    /* storage full or blocked: she is greeted without her picture */
  }
  return clean;
}

export function loadProfile() {
  for (const kind of ['sessionStorage', 'localStorage']) {
    try {
      const p = cleanProfile(JSON.parse(store(kind)?.getItem(PROFILE_KEY) || 'null'));
      if (p) return p;
    } catch {
      /* unreadable: as if nobody had been here */
    }
  }
  return null;
}

export function forgetProfile() {
  for (const kind of ['sessionStorage', 'localStorage']) {
    try {
      store(kind)?.removeItem(PROFILE_KEY);
    } catch {
      /* unavailable */
    }
  }
}

/**
 * What to call someone: their first name, never a title ("Dr. Jane Smith"
 * → "Jane"; with only a title and one name, that name).
 */
export function callName(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  const isTitle = (w) => /^(prof|dr|drs|ir|mr|mrs|ms|mx|mevr|mw|dhr)\.?$/i.test(w);
  while (words.length > 1 && isTitle(words[0])) words.shift();
  return words.length && !isTitle(words[0]) ? words[0] : '';
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

// --- has this person been shown around on this device? ----------------------

const welcomedList = () => {
  try {
    const v = JSON.parse(store('localStorage')?.getItem(WELCOMED_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

export const wasWelcomed = (who) => !who || welcomedList().includes(who);

export function markWelcomed(who) {
  if (!who) return;
  try {
    store('localStorage')?.setItem(WELCOMED_KEY, JSON.stringify([...new Set([...welcomedList(), who])].slice(-12)));
  } catch {
    /* she is welcomed again next time */
  }
}
