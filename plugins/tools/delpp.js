// cr: Abdul MD
// tools/delpp — ek file: metadata + code feature (gabungan se engine3/plugins/tools/delpp.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "delpp",
  "command": [
    "delpp",
    "delprofilebot",
    "delppbot",
    "hapusppbot"
  ],
  "category": "tools",
  "desc": "Delete kar raha hai Photo Profile bot",
  "usage": ".delpp",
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
module.exports = __hm.plugin("tools/delpp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delpp.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'delpp',
      alias: ['delprofilebot', 'delppbot', 'hapusppbot'],
      category: 'tools',
      description: 'Delete kar raha Photo Profile bot',
      usage: '.delpp',
      example: '.delpp',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          const botJid = sock.user?.id
          if (!botJid) {
              await m.reply(`❌ Bot JID nahi mila.`)
              return
          }
          
          await sock.removeProfilePicture(botJid)
          
          await m.reply(
              `✅ *ᴘᴘ ʙᴏᴛ ᴅɪʜᴀᴘᴜs*\n\n` +
              `> Profile Photo bot kamyab delete kiya gaya!`
          )
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          await m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Nahi sakta hai delete kar raha Photo bot.\n` +
              `> _${error.message}_`
          )
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
