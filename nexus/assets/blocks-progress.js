const endpoint = 'https://nexus.vertux.online/api/site/game/blocks';
const guestKey = 'vertux.blocks.guest.v1';
const valid = n => Number.isSafeInteger(n) && n > 0;

async function request(body) {
  if (location.origin !== 'https://vertux.online') return { authenticated: false };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const options = { credentials:'include', cache:'no-store', signal:controller.signal, referrerPolicy:'no-referrer' };
    if (!body) {
      // On older account servers the game stays browser-only, without probing a missing API.
      const status = await fetch('https://nexus.vertux.online/api/auth/site-session', options);
      if (!status.ok) throw Error('Account unavailable');
      const session = await status.json();
      if (!session.ok || typeof session.data?.authenticated !== 'boolean') throw Error('Invalid account');
      if (!session.data.authenticated || status.headers.get('X-Nexus-Blocks') !== '1') return {authenticated:false};
    }
    const response = await fetch(endpoint, {
      ...options,
      ...(body && { method:'POST', keepalive:true, headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) }),
    });
    if (body && [401,403].includes(response.status)) return null;
    if (!response.ok) throw Error('Progress unavailable');
    const {ok, data} = await response.json();
    if (ok && data?.authenticated === false && !body) return data;
    if (ok && data?.authenticated === true && valid(data.level) && typeof data.proof === 'string' && data.proof) return data;
    throw Error('Invalid progress');
  } finally {
    clearTimeout(timer);
  }
}

function guestLevel() {
  const value = Number(localStorage.getItem(guestKey));
  return valid(value) ? value : 1;
}

export function progress(showStatus, loadLevel) {
  // Only anonymous play is stored on this device. Keep account credentials out of storage.
  let owner = null;
  let target = 1;
  let confirmed = 1;
  let saving = false;
  let checking = false;
  let refreshAfterSave = false;

  async function refresh() {
    if (checking) return;
    if (saving) { refreshAfterSave = true; return; }
    checking = true;
    showStatus('loading');
    try {
      const data = await request();
      const next = data.authenticated ? data.proof : 'guest';
      const changed = next !== owner;
      owner = next;
      let status = data.authenticated ? 'accountSave' : 'local';
      if (data.authenticated) confirmed = data.level;
      else {
        try { confirmed = guestLevel(); }
        catch { confirmed = 1; status = 'temporary'; }
      }
      target = changed ? confirmed : Math.max(target, confirmed);
      loadLevel(target, changed);
      showStatus(status);
    } catch {
      showStatus('offline');
    } finally {
      checking = false;
    }
    if (target > confirmed && owner && owner !== 'guest') void sync();
  }

  async function sync() {
    if (saving || checking || !owner || owner === 'guest') return;
    saving = true;
    showStatus('saving');
    try {
      while (confirmed < target) {
        const result = await request({completed:confirmed, proof:owner});
        if (!result || result.proof !== owner) {
          owner = null;
          refreshAfterSave = true;
          return;
        }
        if (result.level <= confirmed) throw Error('Progress not saved');
        confirmed = result.level;
        if (confirmed > target) { target = confirmed; loadLevel(target, false); }
      }
      showStatus('accountSave');
    } catch {
      showStatus('unsaved');
    } finally {
      saving = false;
      if (refreshAfterSave) { refreshAfterSave = false; void refresh(); }
    }
  }

  function win(level) {
    target = Math.max(target, level + 1);
    if (owner === 'guest') {
      try {
        target = Math.max(target, guestLevel());
        localStorage.setItem(guestKey, String(target));
        showStatus('local');
      } catch { showStatus('temporary'); }
    } else if (owner) void sync();
    else showStatus('offline');
    return target;
  }
  return { refresh, win };
}
