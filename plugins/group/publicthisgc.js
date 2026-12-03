// cr: Abdul MD
// group/publicthisgc — ek file: metadata + code feature (gabungan se engine3/plugins/group/publicthisgc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "publicthisgc",
  "command": [
    "publicthisgc",
    "publicgc",
    "publicgroup",
    "publicthisgroup"
  ],
  "category": "group",
  "desc": "Enable karein mode public sirf Group mein ye",
  "usage": ".publicthisgc",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/publicthisgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/publicthisgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  
  const pluginConfig = {
    name: "publicthisgc",
    alias: ["publicgc", "publicgroup", "publicthisgroup"],
    category: "group",
    description: "On karein mode public sirf Group mein ye",
    usage: ".publicthisgc",
    example: ".publicthisgc",
    isOwner: true,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const selfGroups = db.setting("selfGroups") || [];
    const publicGroups = db.setting("publicGroups") || [];
  
    const isSelfGroup = selfGroups.includes(m.chat);
    const isPublicGroup = publicGroups.includes(m.chat);
  
    if (isPublicGroup && !isSelfGroup) {
      return m.reply(
        `ℹ️ *ɢʀᴜᴘ ɪɴɪ sᴜᴅᴀʜ ᴍᴏᴅᴇ ᴘᴜʙʟɪᴄ*\n\n` +
          `> Bot merespon sab member Group mein ye\n\n` +
          `_Gunakan ${m.prefix}selfthisgc ke liye close kar raha hai akses_`,
      );
    }
  
    const updatedSelf = selfGroups.filter((id) => id !== m.chat);
    db.setting("selfGroups", updatedSelf);
  
    if (!publicGroups.includes(m.chat)) {
      db.setting("publicGroups", [...publicGroups, m.chat]);
    }
  
    m.react("🌐");
    return m.reply(
      `🌐 *ᴍᴏᴅᴇ ᴘᴜʙʟɪᴄ ᴅɪᴀᴋᴛɪꜰᴋᴀsɪ*\n\n` +
        `> Bot abhi merespon sab member Group mein ye\n` +
        `> Override mode global on ke liye group ye\n\n` +
        `📋 *Group doosra nahi terpengaruh*\n\n` +
        `_Gunakan ${m.prefix}selfthisgc ke liye close kar raha hai Access lagi_`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
