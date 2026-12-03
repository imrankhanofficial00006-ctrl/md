// cr: Abdul MD
// jpm/stopjpmbasic — ek file: metadata + code feature (gabungan se engine7/plugins/jpm/stopjpmbasic.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "stopjpmbasic",
  "command": [
    "stopjpmbasic",
    "stopjpmb"
  ],
  "category": "broadcast",
  "desc": "Stop kar raha hai JPM Basic jo chal raha hai",
  "usage": ".stopjpmbasic",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/jpm").split('\\').join('/')
module.exports = __hm.plugin("jpm/stopjpmbasic", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stopjpmbasic.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'stopjpmbasic',
      alias: ['stopjpmb'],
      category: 'broadcast',
      description: 'Stop kar raha hai JPM Basic jo ho raha walking',
      usage: '.stopjpmbasic',
      example: '.stopjpmbasic',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      if (!global.statusjpmbasic) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi maujood hai JPM Basic jo ho raha walking`)
      }
      
      global.stopjpmbasic = true
      m.react('⏹️')
      await m.reply(`⏹️ *sᴛᴏᴘ ᴊᴘᴍ ʙᴀsɪᴄ*\n\n> Stop kar raha hai JPM Basic...`)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
