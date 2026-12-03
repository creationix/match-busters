// Hosting: the game is served by revision (https://revision.studio). Its service worker keeps one whole
// version of the game on the device for offline play and fetches new versions. Both the campaign and the
// Ice Lab share the one worker at the site root. Without revision the registration fails quietly.
navigator.serviceWorker?.register('/_revision/sw.js?skip=tests/', { scope: '/' }).catch(() => {});

// The game used to be served from GitHub Pages. A visit there carries the player's saves over to the new
// address (localStorage is per-origin) and goes on there.
const NEW_HOME = 'https://match-busters.revision.site';
const SAVES = ['matchbusters', 'matchbusters-ice-lab'];
if (location.hostname.endsWith('github.io')) {
  const saves = {};
  for (const key of SAVES) { const value = localStorage.getItem(key); if (value) saves[key] = value; }
  navigator.serviceWorker?.getRegistrations().then(all => all.forEach(r => r.unregister())).catch(() => {});
  const path = location.pathname.replace(/^\/match-busters/, '');
  location.replace(NEW_HOME + path + (Object.keys(saves).length ? '#saves=' + encodeURIComponent(JSON.stringify(saves)) : ''));
} else if (location.hash.startsWith('#saves=')) {
  try {
    const saves = JSON.parse(decodeURIComponent(location.hash.slice(7)));
    // Never overwrite progress already made at the new address.
    for (const key of SAVES) if (typeof saves[key] === 'string' && !localStorage.getItem(key)) localStorage.setItem(key, saves[key]);
  } catch {}
  history.replaceState(null, '', location.pathname + location.search);
}

let reloading = false;
/**
 * Reloads to a new version, if there is one, when nothing would be interrupted.
 * The page says `<meta name="app-update" content="manual">`, so this is the only way it reloads.
 * Called every frame with whether the player is in the middle of something.
 */
export function updateWhenIdle(busy) {
  if (busy || reloading || !window.appUpdate?.waiting) return;
  reloading = true;
  window.appUpdate.reload();
}
