// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
/**
 * Alight Motion role hierarchy
 * free < member < reseller < premium < partner < owner
 */
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const __hmm2 = require("../../config.e7.js"); const config = __hmDef(__hmm2); const { "isOwner": isConfigOwner } = __hmm2;

const ROLES = ["free", "member", "reseller", "premium", "partner", "owner"];
const RANK = {
  free: 0,
  member: 1,
  reseller: 2,
  premium: 3,
  partner: 4,
  owner: 99,
};

/** Kaun ijazat add role kya — owner & bot (isOwner true) sakta nambah tamam role */
const CAN_ADD = {
  owner: ["member", "reseller", "premium", "partner", "owner"],
  partner: ["member", "reseller", "premium"],
  premium: ["member", "reseller"],
  reseller: ["member"],
  member: [],
  free: [],
};

const DB_DIR = path.join(process.cwd(), "database");
const FILES = {
  member: path.join(DB_DIR, "am-member.json"),
  reseller: path.join(DB_DIR, "am-reseller.json"),
  premium: path.join(DB_DIR, "am-premium.json"),
  partner: path.join(DB_DIR, "am-partner.json"),
  owner: path.join(DB_DIR, "am-owner.json"),
  usage: path.join(DB_DIR, "am-usage.json"),
};

/** Check karein owner asli seedha se config.js (config.owner.number + Number bot) */
function isRealOwner(jid) {
  try {
    return Boolean(isConfigOwner(String(jid || "").replace(/\D/g, "")));
  } catch {
    return false;
  }
}

function ensure() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  for (const f of Object.values(FILES)) {
    if (!fs.existsSync(f)) {
      fs.writeFileSync(f, JSON.stringify({}, null, 2));
    }
  }
}

function read(file) {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8") || "{}") || {};
  } catch {
    return {};
  }
}

function write(file, data) {
  ensure();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function normalizeJid(input) {
  if (!input) return null;
  let s = String(input).trim();
  // @tag already jid
  if (s.includes("@")) {
    s = s.split(":")[0].replace(/[^0-9@.\-a-z]/gi, "");
    if (!s.includes("@")) s = s + "@s.whatsapp.net";
    // lid form keep as is if @lid
    return s;
  }
  // digits only phone
  let num = s.replace(/\D/g, "");
  if (num.startsWith("0")) num = "62" + num.slice(1);
  if (!num) return null;
  return num + "@s.whatsapp.net";
}

function extractTarget(m, text = "") {
  // 1) mention
  const mentions =
    m.message?.extendedTextMessage?.contextInfo?.mentionedJid ||
    m.mentionedJid ||
    m.mentions ||
    [];
  if (Array.isArray(mentions) && mentions[0]) {
    return normalizeJid(mentions[0]);
  }
  // 2) reply
  const q =
    m.quoted?.sender ||
    m.quoted?.participant ||
    m.message?.extendedTextMessage?.contextInfo?.participant;
  if (q) return normalizeJid(q);
  // 3) number / jid in text
  const raw = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  // skip role token if first
  for (const part of raw) {
    if (ROLES.includes(part.toLowerCase())) continue;
    const j = normalizeJid(part);
    if (j) return j;
  }
  return null;
}

function listHas(file, jid) {
  const db = read(file);
  const id = normalizeJid(jid);
  if (!id) return false;
  const num = id.replace(/\D/g, "");
  return Boolean(db[id] || db[num] || Object.keys(db).some((k) => k.replace(/\D/g, "") === num));
}

function listAdd(file, jid, meta = {}) {
  const db = read(file);
  const id = normalizeJid(jid);
  if (!id) return false;
  db[id] = {
    since: Date.now(),
    by: meta.by || null,
    ...meta,
  };
  write(file, db);
  return true;
}

function listDel(file, jid) {
  const db = read(file);
  const id = normalizeJid(jid);
  if (!id) return false;
  const num = id.replace(/\D/g, "");
  let removed = false;
  for (const k of Object.keys(db)) {
    if (k === id || k.replace(/\D/g, "") === num) {
      delete db[k];
      removed = true;
    }
  }
  if (removed) write(file, db);
  return removed;
}

/** Delete karein se tamam role list */
function clearAllRoles(jid) {
  for (const role of ["member", "reseller", "premium", "partner", "owner"]) {
    listDel(FILES[role], jid);
  }
}

function setRole(jid, role, meta = {}) {
  role = String(role || "").toLowerCase();
  if (role === "free") {
    clearAllRoles(jid);
    return true;
  }
  if (!ROLES.includes(role) || role === "free") return false;
  clearAllRoles(jid);
  return listAdd(FILES[role], jid, meta);
}

function getRole(jid, isOwner = false) {
  // owner asli (config.owner.number / number bot) hamesha jeet gaye
  if (isOwner || isRealOwner(jid)) return "owner";
  if (listHas(FILES.owner, jid)) return "owner";
  if (listHas(FILES.partner, jid)) return "partner";
  if (listHas(FILES.premium, jid)) return "premium";
  if (listHas(FILES.reseller, jid)) return "reseller";
  if (listHas(FILES.member, jid)) return "member";
  return "free";
}

function rankOf(role) {
  return RANK[role] ?? 0;
}

function canAddRole(actorRole, targetRole) {
  const allowed = CAN_ADD[actorRole] || [];
  return allowed.includes(String(targetRole || "").toLowerCase());
}

function canManageTarget(actorRole, targetCurrentRole) {
  // zaroori hai zyada ooncha se target
  return rankOf(actorRole) > rankOf(targetCurrentRole);
}

/** daily success quota for free */
function getUsage(jid) {
  const db = read(FILES.usage);
  const id = normalizeJid(jid);
  const num = id?.replace(/\D/g, "") || "";
  return db[id] || db[num] || null;
}

function canUseAm(jid, isOwner = false) {
  const role = getRole(jid, isOwner);
  if (role === "owner" || role === "partner" || role === "premium" || role === "reseller" || role === "member") {
    return { ok: true, role, remain: Infinity };
  }
  // free: 1 kamyab / din
  const usage = getUsage(jid);
  const today = new Date().toISOString().slice(0, 10);
  if (!usage || usage.date !== today) {
    return { ok: true, role: "free", remain: 1 };
  }
  if ((usage.success || 0) < 1) {
    return { ok: true, role: "free", remain: 1 - (usage.success || 0) };
  }
  return { ok: false, role: "free", remain: 0, message: "Limit free 1x/din ho chuka istemal hota hai. Upgrade member/reseller/premium/partner." };
}

/** sirf dipanggil agar SUCCESS premiumin */
function markSuccess(jid) {
  const id = normalizeJid(jid);
  if (!id) return;
  const db = read(FILES.usage);
  const today = new Date().toISOString().slice(0, 10);
  const num = id.replace(/\D/g, "");
  const prev = db[id] || db[num];
  if (!prev || prev.date !== today) {
    db[id] = { date: today, success: 1 };
  } else {
    db[id] = { date: today, success: (prev.success || 0) + 1 };
  }
  // cleanup alt key
  if (db[num] && num !== id) delete db[num];
  write(FILES.usage, db);
}

function listRole(role) {
  role = String(role || "").toLowerCase();
  if (!FILES[role]) return {};
  return read(FILES[role]);
}


const __hmDefault = {
  ROLES,
  RANK,
  getRole,
  setRole,
  clearAllRoles,
  canAddRole,
  canManageTarget,
  canUseAm,
  markSuccess,
  extractTarget,
  normalizeJid,
  listRole,
};

Object.defineProperty(__hmExports, "ROLES", { enumerable: true, get: () => ROLES });
Object.defineProperty(__hmExports, "RANK", { enumerable: true, get: () => RANK });
Object.defineProperty(__hmExports, "CAN_ADD", { enumerable: true, get: () => CAN_ADD });
Object.defineProperty(__hmExports, "isRealOwner", { enumerable: true, get: () => isRealOwner });
Object.defineProperty(__hmExports, "normalizeJid", { enumerable: true, get: () => normalizeJid });
Object.defineProperty(__hmExports, "extractTarget", { enumerable: true, get: () => extractTarget });
Object.defineProperty(__hmExports, "clearAllRoles", { enumerable: true, get: () => clearAllRoles });
Object.defineProperty(__hmExports, "setRole", { enumerable: true, get: () => setRole });
Object.defineProperty(__hmExports, "getRole", { enumerable: true, get: () => getRole });
Object.defineProperty(__hmExports, "rankOf", { enumerable: true, get: () => rankOf });
Object.defineProperty(__hmExports, "canAddRole", { enumerable: true, get: () => canAddRole });
Object.defineProperty(__hmExports, "canManageTarget", { enumerable: true, get: () => canManageTarget });
Object.defineProperty(__hmExports, "getUsage", { enumerable: true, get: () => getUsage });
Object.defineProperty(__hmExports, "canUseAm", { enumerable: true, get: () => canUseAm });
Object.defineProperty(__hmExports, "markSuccess", { enumerable: true, get: () => markSuccess });
Object.defineProperty(__hmExports, "listRole", { enumerable: true, get: () => listRole });
Object.defineProperty(__hmExports, "FILES", { enumerable: true, get: () => FILES });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
