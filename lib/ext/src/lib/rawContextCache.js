// cr: Abdul MD
/**
 * rawContextCache.js
 * Cache contextInfo raw se har Message enter karein/exit PEHLE mein-serialize.
 * Used ke taur par fallback waqt sock.store.loadMessage() Failed (mis. Message
 * naya wala sirf sent bot khud aur abhi nahi sempat ke-index mein store),
 * kyunki m.quoted Result serialize framework vx ho chuka "dibersihin" aur
 * nahi le jao contextInfo (externalAdReply, quotedMessage, wagera) dobara.
 *
 * Pattern cache & auto-expire niru albumCache.js.
 */

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minute
const rawContextStore = new Map(); // key: paigham id -> { contextInfo, cachedAt }

/**
 * Save karein contextInfo raw se ek raw message (pehle serialize).
 * @param {Object} msg - Raw message se Baileys (messages.upsert item)
 */
function cacheRawContext(msg) {
  try {
    const id = msg?.key?.id;
    if (!id) return;

    const content = msg?.message;
    if (!content) return;

    // contextInfo sakta hai nempel mein berbagai Type Content (extendedTextMessage,
    // interactiveMessage, imageMessage, wagera) — lein jo pehla mila.
    const type = Object.keys(content).find((k) => content[k]?.contextInfo);
    const contextInfo = type ? content[type].contextInfo : null;

    if (!contextInfo) return;

    rawContextStore.set(id, {
      contextInfo,
      cachedAt: Date.now(),
    });
  } catch (e) {
    // silent fail, ye sirf fallback layer
  }
}

/**
 * Lein contextInfo raw ki bunyad par message id.
 * @param {string} id - Message id (m.key.id / m.id)
 * @returns {Object|null}
 */
function getRawContext(id) {
  if (!id) return null;
  const entry = rawContextStore.get(id);
  if (!entry) return null;

  if (Date.now() - entry.cachedAt > CACHE_TTL_MS) {
    rawContextStore.delete(id);
    return null;
  }

  return entry.contextInfo;
}

// Bersihin entry basi har 5 minute taake Map nahi bengkak
setInterval(() => {
  const now = Date.now();
  for (const [id, entry] of rawContextStore) {
    if (now - entry.cachedAt > CACHE_TTL_MS) rawContextStore.delete(id);
  }
}, 5 * 60 * 1000);

module.exports = { cacheRawContext, getRawContext };