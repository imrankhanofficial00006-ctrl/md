// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
/**
 * haimiya-group-cache.js
 *
 * EK Source cache metadata Group WhatsApp, used bareng-bareng ki taraf se
 * poora project (connection.js, handler.js, plugin kuch bhi jo zaroorat hai).
 *
 * Pehle wala maujood hai 2 cache Separate jo nahi aapas mein sinkron:
 * - `groupCache` (NodeCache) mein connection.js
 * - `global.groupMetadataCache` (Map, shape farq-farq) mein connection.js
 * (chats.upsert) AUR handler.js (welcome/goodbye)
 * Efeknya: ek Group sakta ke-cache ek jagah par lekin dianggap "nahi maujood hai"
 * mein jagah doosra -> sock.groupMetadata() server par WA dipanggil repeat
 * lagatar Group banayein wohi = boros API call, galat ek penyumbang
 * "kena limit"/overlimit pas bot Active mein bohot Group rame.
 *
 * In-memory sirf (nahi mein-persist ke disk) -- metadata Group waqai sifatnya
 * temporary & asaan mein-fetch repeat agar waqai zaroorat, toh nahi zaroorat
 * numpuk file mein database.
 */

const NodeCache = __hmDef(require("node-cache"));
const { cacheParticipantLids } = require("./haimiya-lid.e8.js");

const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false });

/**
 * Lein metadata Group: cache pehle, fetch ke WA sirf agar cache empty.
 * Ye jo zaroori used har jagah taake nahi maujood hai fetch dobel Group banayein
 * wohi mein window Time singkat.
 *
 * Har baar mila metadata naya (fresh se WA), seedha cache mapping
 * LID -> Number asli tamam participant-. Ye jo banayein resolve LID pas
 * welcome/goodbye tetep akurat agarche member jo bersangkutan ho chuka
 * exit duluan pehle hum sempat read karein metadata dobara -- dauran wo
 * kabhi "kelihat" mein metadata manapun (join, chat Active, wagera), nomornya
 * ho chuka kesimpen duluan mein cache persisten (database/lid-cache.json).
 */
async function getCachedGroupMetadata(sock, jid) {
  if (!jid) return null;
  const cached = groupCache.get(jid);
  if (cached) return cached;
  try {
    const fresh = await (sock._rawGroupMetadata || sock.groupMetadata.bind(sock))(jid);
    if (fresh) {
      groupCache.set(jid, fresh);
      if (fresh.participants) cacheParticipantLids(fresh.participants);
    }
    return fresh;
  } catch {
    return null;
  }
}

function setCachedGroupMetadata(jid, data) {
  if (!jid || !data) return;
  groupCache.set(jid, data);
  if (data.participants) cacheParticipantLids(data.participants);
}

function invalidateGroupMetadata(jid) {
  if (!jid) return;
  groupCache.del(jid);
}

const _pending = new Map();

/**
 * Bungkus sock.groupMetadata taake TAMAM pemanggil (plugin, group-protection,
 * getName, wagera) automatic ke zariye cache wohi:
 * - cache hit -> seedha back, baghair request server par WA
 * - panggilan bersamaan ke liye Group wohi -> digabung toh 1 request
 * - error Fixed dilempar jaise aslinya (perilaku pemanggil nahi changed)
 * Cache dibuang automatic agar Group changed (groups.update) ya ke baad
 * Action admin ke zariye bot (promote/demote, Name change karein/Description/setting).
 */
function wrapSocketGroupMetadata(sock) {
  if (!sock || sock._rawGroupMetadata) return;
  const raw = sock.groupMetadata.bind(sock);
  sock._rawGroupMetadata = raw;

  sock.groupMetadata = async (jid) => {
    if (!jid) return raw(jid);
    const cached = groupCache.get(jid);
    if (cached) return cached;
    let p = _pending.get(jid);
    if (!p) {
      p = raw(jid)
        .then((fresh) => {
          if (fresh) setCachedGroupMetadata(jid, fresh);
          return fresh;
        })
        .finally(() => _pending.delete(jid));
      _pending.set(jid, p);
    }
    return p;
  };

  // Buang cache pehle handler doosra Road, taake refetch mein handler wo fresh.
  sock.ev.on("groups.update", (updates) => {
    for (const u of updates || []) if (u?.id) groupCache.del(u.id);
  });

  const after = (name, jidOf, when = () => true) => {
    const orig = sock[name];
    if (typeof orig !== "function") return;
    sock[name] = async (...args) => {
      const res = await orig.apply(sock, args);
      try { if (when(args)) invalidateGroupMetadata(jidOf(args)); } catch {}
      return res;
    };
  };
  const first = (a) => a[0];
  after("groupParticipantsUpdate", first, (a) => a[2] === "promote" || a[2] === "demote");
  after("groupUpdateSubject", first);
  after("groupUpdateDescription", first);
  after("groupSettingUpdate", first);
  after("groupToggleEphemeral", first);
  after("groupMemberAddMode", first);
  after("groupJoinApprovalMode", first);
}



Object.defineProperty(__hmExports, "groupCache", { enumerable: true, get: () => groupCache });
Object.defineProperty(__hmExports, "getCachedGroupMetadata", { enumerable: true, get: () => getCachedGroupMetadata });
Object.defineProperty(__hmExports, "setCachedGroupMetadata", { enumerable: true, get: () => setCachedGroupMetadata });
Object.defineProperty(__hmExports, "invalidateGroupMetadata", { enumerable: true, get: () => invalidateGroupMetadata });
Object.defineProperty(__hmExports, "wrapSocketGroupMetadata", { enumerable: true, get: () => wrapSocketGroupMetadata });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
