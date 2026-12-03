// cr: Abdul MD
// group/mutegc — ek file: metadata + code feature (gabungan se engine3/plugins/group/mutegc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mutegc",
  "command": [
    "mutegc",
    "mutegrup",
    "blockbot",
    "lockbot"
  ],
  "category": "group",
  "desc": "Block karein command bot ke liye member, sirf admin/owner jo sakta use karein",
  "usage": ".mutegc",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/mutegc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mutegc.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  
  const pluginConfig = {
    name: "mutegc",
    alias: ["mutegrup", "mutebot", "blockbot", "lockbot"],
    category: "group",
    description: "Block karein command bot ke liye member, sirf admin/owner jo sakta hai istemal karein",
    usage: ".mutegc",
    example: ".mutegc",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    isBotAdmin: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const groupData = db.getGroup(m.chat) || {};
  
    if (groupData.mutegc) {
      return m.reply(
        `🔇 *Mute GC Ho chuka On*\n\n` +
          `> Member nahi sakta hai use kar raha hai command bot Group mein ye\n` +
          `> Sirf admin group aur Bot Owner jo sakta hai Access\n\n` +
          `_Ketik *${m.prefix}unmutegc* ke liye membuka_`
      );
    }
  
    db.setGroup(m.chat, { mutegc: true });
    const ctx = saluranCtx();
    const groupName = m.groupMetadata?.subject || "is Group";
  
    return m.reply(
      `🔇 *Mute GC On*\n\n` +
        `> Group: *${groupName}*\n` +
        `> Member nahi sakta hai use kar raha hai command bot\n` +
        `> Admin group aur Bot Owner Fixed sakta hai Access\n\n` +
        `_Ketik *${m.prefix}unmutegc* ke liye membuka_`,
      { contextInfo: ctx }
    );
  }
  
  function isMutegc(groupJid, db) {
    const group = db.getGroup(groupJid) || {};
    return !!group.mutegc;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "isMutegc", { enumerable: true, get: () => isMutegc });
  return __hmExports
})
