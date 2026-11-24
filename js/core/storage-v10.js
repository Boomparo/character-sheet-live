(function () {
  'use strict';
  // Only reproducible, downloaded definitions may be evicted. Never user data.
  const GENERATED_KEYS = ['v9-srd-2024-items-v6', 'v10-srd-spells-v1'];
  let lastError = '';
  function failure(error) {
    const quota = error?.name === 'QuotaExceededError' || /quota/i.test(error?.message || '');
    const message = quota
      ? 'Browser storage is full. No character was replaced. Export a backup of all characters before freeing space.'
      : error?.name === 'SecurityError'
        ? 'Browser storage is blocked. Allow this site to save data, then retry. No character was replaced.'
        : 'Browser storage could not be written. No character was replaced. Export a backup and retry.';
    lastError = message;
    if (window.dispatchEvent && window.CustomEvent) window.dispatchEvent(new CustomEvent('character-storage-error', { detail: message }));
    return new Error(message, { cause: error });
  }
  function writeJSON(key, value) {
    const raw = JSON.stringify(value);
    try { localStorage.setItem(key, raw); }
    catch (error) {
      if (error?.name !== 'QuotaExceededError' && !/quota/i.test(error?.message || '')) throw failure(error);
      for (const generated of GENERATED_KEYS) { try { localStorage.removeItem(generated); } catch (_) {} }
      try { localStorage.setItem(key, raw); } catch (retryError) { throw failure(retryError); }
    }
    const recovered = !!lastError;
    lastError = '';
    if (recovered && window.dispatchEvent && window.CustomEvent) window.dispatchEvent(new CustomEvent('character-storage-saved'));
  }
  const cacheURL = key => new URL(`__catalog_cache__/${key}`, window.location.href).href;
  async function cacheRead(key) {
    try {
      const cache = await window.caches.open('custom-beyond-catalogs-v1');
      const response = await cache.match(cacheURL(key));
      if (response) return await response.json();
    } catch (_) {}
    try {
      const legacy = JSON.parse(localStorage.getItem(key) || 'null');
      if (legacy) await cacheWrite(key, legacy);
      return legacy;
    } catch (_) { return null; }
  }
  async function cacheWrite(key, value) {
    try {
      const cache = await window.caches.open('custom-beyond-catalogs-v1');
      await cache.put(cacheURL(key), new Response(JSON.stringify(value), { headers: { 'Content-Type': 'application/json' } }));
      localStorage.removeItem(key);
    } catch (_) {} // Optional cache failure must never block the sheet.
  }
  window.CharacterStorage = { writeJSON, cacheRead, cacheWrite, lastError: () => lastError };
})();
