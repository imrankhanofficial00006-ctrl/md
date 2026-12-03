// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
// engine3 + decodeJid (izafi)
const { jidDecode } = require("@whiskeysockets/baileys");
Object.assign(__hmExports, __hmNs(require("./haimiya-serialize.js")));
const __hmm1 = require("./haimiya-serialize.js"); __hmExports["default"] = __hmDef(__hmm1);
function decodeJid(jid) {
  if (!jid) return jid
  if (/:\d+@/gi.test(jid)) {
    const d = jidDecode(jid) || {}
    return (d.user && d.server && d.user + '@' + d.server) || jid
  }
  return jid
}

Object.defineProperty(__hmExports, "decodeJid", { enumerable: true, get: () => decodeJid });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
