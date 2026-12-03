// cr: Abdul MD
// group/setintro — ek file: metadata + code feature (gabungan se engine3/plugins/group/setintro.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setintro",
  "command": [
    "setperkenalan",
    "introset"
  ],
  "category": "group",
  "desc": "Set Message intro Group (admin only)",
  "usage": ".setintro <pesan>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/setintro", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setintro.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'setintro',
      alias: ['setperkenalan', 'introset'],
      category: 'group',
      description: 'Set paigham intro group (admin only)',
      usage: '.setintro <paigham>',
      example: '.setintro Khush Aamdeed @user mein @group!',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true,
      isAdmin: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const introText = m.fullArgs?.trim() || m.text?.trim()
      
      if (!introText) {
          return m.reply(
              `📝 *sᴇᴛ ɪɴᴛʀᴏ*\n\n` +
              `> Daalein paigham intro!\n\n` +
              `*Placeholder jo Available:*\n` +
              `> @user - Naam user\n` +
              `> @group - Naam group\n` +
              `> @count - Amount member\n` +
              `> @date - Tareekh din ye\n` +
              `> @time - Waqt abhi\n` +
              `> @desc - Tafseel group\n` +
              `> @botname - Naam bot\n\n` +
              `*Contoh:*\n` +
              `> .setintro Khush aamdeed @user Group mein @group! 👋`
          )
      }
      
      const groupData = db.getGroup(m.chat) || db.setGroup(m.chat)
      groupData.intro = introText
      db.setGroup(m.chat, groupData)
      db.save()
      
      await m.reply(
          `✅ *ɪɴᴛʀᴏ ᴅɪsᴀᴠᴇ!*\n` +
          `Paigham intro group kamyab tabdeel kiya gaya.\n` +
          `Type karein *${m.prefix}intro* ke liye dekh raha hai hasilnya.`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
