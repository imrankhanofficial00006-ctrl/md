// cr: Abdul MD
// group/delppgc — ek file: metadata + code feature (gabungan se engine3/plugins/group/delppgc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "delppgc",
  "command": [
    "delppgc",
    "delprofilegc",
    "delppgroup",
    "hapusppgc"
  ],
  "category": "group",
  "desc": "Delete kar raha hai Photo Profile Group",
  "usage": ".delppgc",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/delppgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delppgc.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'delppgc',
      alias: ['delprofilegc', 'delppgroup', 'hapusppgc'],
      category: 'group',
      description: 'Delete kar raha Photo Profile group',
      usage: '.delppgc',
      example: '.delppgc',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: true,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          await sock.removeProfilePicture(m.chat)
          
          await m.reply(
              `✅ PP Group abhi ho chuka botak`
          )
      } catch (error) {
          await m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Nahi sakta hai delete kar raha Photo group.\n` +
              `> _${error.message}_`
          )
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
