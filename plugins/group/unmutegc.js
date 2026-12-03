// cr: Abdul MD
// group/unmutegc — ek file: metadata + code feature (gabungan se engine3/plugins/group/unmutegc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "unmutegc",
  "command": [
    "unmutegc",
    "unmutegrup",
    "unmutebot",
    "unblockbot",
    "unlockbot"
  ],
  "category": "group",
  "desc": "kholein block karein command bot ke liye member Group mein",
  "usage": ".unmutegc",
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
module.exports = __hm.plugin("group/unmutegc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/unmutegc.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  
  const pluginConfig = {
    name: "unmutegc",
    alias: ["unmutegrup", "unmutebot", "unblockbot", "unlockbot"],
    category: "group",
    description: "Kholein block karein command bot ke liye member Group mein",
    usage: ".unmutegc",
    example: ".unmutegc",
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
  
    if (!groupData.mutegc) {
      return m.reply(
        `🔊 *Mute GC Nahi On*\n\n` +
          `> Member ho chuka sakta hai use kar raha hai command bot Group mein ye`
      );
    }
  
    db.setGroup(m.chat, { mutegc: false });
    const ctx = saluranCtx();
    const groupName = m.groupMetadata?.subject || "is Group";
  
    return m.reply(
      `🔊 *Mute GC Off*\n\n` +
        `> Group: *${groupName}*\n` +
        `> Member abhi sakta hai use kar raha hai command bot dobara\n\n` +
        `_Ketik *${m.prefix}mutegc* ke liye memblokir kembali_`,
      { contextInfo: ctx }
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
