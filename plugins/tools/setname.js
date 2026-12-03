// cr: Abdul MD
// tools/setname — ek file: metadata + code feature (gabungan se engine3/plugins/tools/setname.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setnamebot",
  "command": [
    "setbotnama"
  ],
  "category": "tools",
  "desc": "Change Name Profile bot",
  "usage": ".setname <nama baru>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/setname", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setname.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'setname',
      alias: ['setnamebot', 'setbotnama'],
      category: 'tools',
      description: 'Change naam Profile bot',
      usage: '.setname <naam naya>',
      example: '.setname Abdul MD',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const newName = m.text?.trim()
      
      if (!newName) {
          await m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}setname Naam Bot Naya\``
          )
          return
      }
      
      if (newName.length < 1 || newName.length > 25) {
          await m.reply(
              `⚠️ *ᴠᴀʟɪᴅᴀsɪ*\n\n` +
              `> Naam bot zaroori hai 1-25 Character.`
          )
          return
      }
      
      try {
          await sock.updateProfileName(newName)
          
          await m.reply(
              `✅ *ɴᴀᴍᴀ ʙᴏᴛ ᴅɪᴜʙᴀʜ*\n\n` +
              `> Naam bot abhi: *${newName}*`
          )
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          await m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Nahi sakta hai change naam bot.\n` +
              `> _${error.message}_`
          )
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
