// cr: Abdul MD
// lib/groupMetaCache.js
// Cache in-memory ke liye groupMetadata taake nahi fetch ke WA server har paigham dakhil hon.
// Cache mein-update ke zariye event ('group-participants.update' & 'groups.update'),
// nahi hai se messageHandler. messageHandler sirf READ KAREIN se sini.

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 ghanta, tetep mein-refresh duluan ke zariye event

const store = new Map(); // groupJid -> { data, ts }

/**
 * Lein metadata Group se cache. Agar empty/expired, fallback fetch live
 * (bohot) phir save karein ke cache taake Message agla / Next nahi fetch dobara.
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {string} groupJid
 * @returns {Promise<object|null>}
 */
async function getGroupMetadata(sock, groupJid) {
  const cached = store.get(groupJid);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    console.log('🔥 CACHE HIT:', groupJid);   // 👈 tambahin ye
    return cached.data;
  }

  try {
    const meta = await sock.groupMetadata(groupJid);
    store.set(groupJid, { data: meta, ts: Date.now() });
    console.log('🔥 CACHE MISS (fetch naya):', groupJid);   // 👈 tambahin ye
    return meta;
  } catch (e) {
    // Agar fetch nakaam lekin abhi bhi maujood hai cache purana (agarche expired), zyada accha
    // istemal karein wo daripada return null (mencegah feature jo zaroorat hai groupMeta damaged total).
    if (cached) return cached.data;
    return null;
  }
}

/**
 * Dipanggil se event listener (group-participants.update, groups.update)
 * ke baad sakta groupMeta Latest. Ye jo banayein cache hamesha fresh baghair
 * zaroorat fetch mein messageHandler.
 * @param {string} groupJid
 * @param {object} meta
 */
function setGroupMetadata(groupJid, meta) {
  if (!groupJid || !meta) return;
  store.set(groupJid, { data: meta, ts: Date.now() });
}

/**
 * Delete karein entry cache khaas (Example waqt bot mein-kick se Group).
 * @param {string} groupJid
 */
function invalidate(groupJid) {
  store.delete(groupJid);
}

/**
 * Buang poora cache (kam hi used, Example reconnect total).
 */
function clearAll() {
  store.clear();
}

module.exports = {
  getGroupMetadata,
  setGroupMetadata,
  invalidate,
  clearAll,
};