// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmUrl = require('url').pathToFileURL(__filename).href;
const __hmExports = {};
const path = __hmDef(require("path"));
const { fileURLToPath } = require("url");
const { openStore, importJsonOnce } = require("./haimiya-sqlite-store.js");


const DB_FILE = path.join(__dirname, "../../database/main/haimiya.db");
const LEGACY_JSON = path.join(__dirname, "../../database/main/premium_groups.json");
const STORE = "premium_groups";

let cache = null;
let sql = null;

function load() {
  if (cache) return cache;
  try {
    sql = openStore(DB_FILE);
    importJsonOnce(sql, STORE, LEGACY_JSON);
    const data = sql.load(STORE, {});
    cache = data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch (e) {
    console.error("[premium-group] nakaam load:", e.message);
    cache = {};
  }
  return cache;
}

function save() {
  try {
    if (!sql) load();
    sql.save(STORE, cache || {});
  } catch (e) {
    console.error("[premium-group] nakaam save karein:", e.message);
  }
}

function normalizeGroupId(id) {
  const s = String(id || "").trim();
  if (!s) return "";
  return s.includes("@g.us") ? s : s.replace(/[^0-9-]/g, "") + "@g.us";
}

function isExpiredEntry(data) {
  if (!data) return true;
  if (data.isLifetime) return false;
  return !data.expiredAt || data.expiredAt <= Date.now();
}

/** Check karein kya Group premium (Active). Entry jo ho chuka expired automatic deleted. */
function isPremiumGroup(groupId) {
  if (!groupId || !String(groupId).endsWith("@g.us")) return false;
  const db = load();
  const data = db[groupId];
  if (!data) return false;
  if (isExpiredEntry(data)) {
    delete db[groupId];
    save();
    return false;
  }
  return true;
}

function getPremiumGroup(groupId) {
  return load()[groupId] || null;
}

/**
 * Add karein / perpanjang premium Group.
 * @param {number} expiredAt timestamp ms, ya Infinity ke liye lifetime
 * @returns {{extended: boolean, data: object}}
 */
function addPremiumGroup({ groupId, name, expiredAt, durationMs, addedBy }) {
  const db = load();
  const now = Date.now();
  const existing = db[groupId];
  const extended = !!existing && !isExpiredEntry(existing);
  const lifetime = expiredAt === Infinity;

  let finalExpired = 0;
  if (!lifetime) {
    if (extended && !existing.isLifetime && durationMs) {
      finalExpired = existing.expiredAt + durationMs;
    } else if (extended && existing.isLifetime) {
      finalExpired = expiredAt;
    } else {
      finalExpired = expiredAt;
    }
  }

  db[groupId] = {
    name: name || existing?.name || "Unknown",
    addedAt: existing?.addedAt || now,
    updatedAt: now,
    expiredAt: lifetime ? 0 : finalExpired,
    isLifetime: lifetime,
    addedBy: addedBy || existing?.addedBy || null,
  };
  save();
  scheduleTick();
  return { extended, data: db[groupId] };
}

function removePremiumGroup(groupId) {
  const db = load();
  if (!db[groupId]) return null;
  const old = db[groupId];
  delete db[groupId];
  save();
  return old;
}

/** List tamam Group premium (Included jo ho chuka expired, taake owner sakta dekhein). */
function listPremiumGroups() {
  const db = load();
  return Object.entries(db).map(([id, data]) => ({ id, ...data }));
}

/** Sab delete karein entry expired, return Amount jo deleted. */
function pruneExpired() {
  const db = load();
  let n = 0;
  for (const [id, data] of Object.entries(db)) {
    if (isExpiredEntry(data)) {
      delete db[id];
      n++;
    }
  }
  if (n) save();
  return n;
}

function formatRemaining(data) {
  if (data.isLifetime) return "Permanent";
  const diff = (data.expiredAt || 0) - Date.now();
  if (diff <= 0) return "EXPIRED";
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const mnt = Math.floor((diff % 3600000) / 60000);
  const sec = Math.floor((diff % 60000) / 1000);
  if (d > 0) return `${d}d ${h}h ${mnt}m ${sec}s`;
  if (h > 0) return `${h}h ${mnt}m ${sec}s`;
  if (mnt > 0) return `${mnt}m ${sec}s`;
  return `${sec}s`;
}

let watcherSock = null;
let watcherTimer = null;
const MAX_WAIT = 30 * 1000; // Fixed check karein file har 30 second (deteksi edit manual)

async function expireDue() {
  const db = load();
  const due = Object.entries(db).filter(([, d]) => isExpiredEntry(d));
  for (const [id, data] of due) {
    delete db[id];
    save();
    try {
      await watcherSock.sendMessage(id, {
        text:
          `⏰ *PREMIUM Group ENDED*\n\n` +
          `Period premium group *${data.name || "ye"}* ho chuka khatam.\n` +
          `Owner se rabta karein ke liye perpanjang.`,
      });
    } catch {}
  }
}

async function tick() {
  watcherTimer = null;
  try {
    await expireDue();
  } catch (e) {
    console.error("[premium-group] watcher error:", e.message);
  }
  scheduleTick();
}

// Jadwalkan pengecekan exact mein second expired Nearest (Max 30 second)
function scheduleTick() {
  if (!watcherSock) return;
  if (watcherTimer) clearTimeout(watcherTimer);
  const now = Date.now();
  let wait = MAX_WAIT;
  for (const d of Object.values(load())) {
    if (d.isLifetime || !d.expiredAt) continue;
    wait = Math.min(wait, Math.max(d.expiredAt - now, 0) + 50);
  }
  watcherTimer = setTimeout(tick, wait);
  if (watcherTimer.unref) watcherTimer.unref();
}

/**
 * Watcher realtime: Group dicabut exact waqt expired aur grupnya dikabari.
 * Sirf dipanggil bohot (Safe dipanggil repeating).
 */
function startPremiumGroupWatcher(sock) {
  if (watcherSock || !sock) return;
  watcherSock = sock;
  scheduleTick();
}
Object.defineProperty(__hmExports, "normalizeGroupId", { enumerable: true, get: () => normalizeGroupId });
Object.defineProperty(__hmExports, "isPremiumGroup", { enumerable: true, get: () => isPremiumGroup });
Object.defineProperty(__hmExports, "getPremiumGroup", { enumerable: true, get: () => getPremiumGroup });
Object.defineProperty(__hmExports, "addPremiumGroup", { enumerable: true, get: () => addPremiumGroup });
Object.defineProperty(__hmExports, "removePremiumGroup", { enumerable: true, get: () => removePremiumGroup });
Object.defineProperty(__hmExports, "listPremiumGroups", { enumerable: true, get: () => listPremiumGroups });
Object.defineProperty(__hmExports, "pruneExpired", { enumerable: true, get: () => pruneExpired });
Object.defineProperty(__hmExports, "formatRemaining", { enumerable: true, get: () => formatRemaining });
Object.defineProperty(__hmExports, "startPremiumGroupWatcher", { enumerable: true, get: () => startPremiumGroupWatcher });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
