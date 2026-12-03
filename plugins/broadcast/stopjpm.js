// cr: Abdul MD
// jpm/stopjpm — ek file: metadata + code feature (gabungan se engine1/plugins/jpm/stopjpm.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "stopjpm",
  "command": [
    "stopjpm",
    "stopjasher",
    "stopjaser"
  ],
  "category": "broadcast",
  "desc": "stop karein Process JPM",
  "usage": ".stopjpm",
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
module.exports = __hm.plugin("jpm/stopjpm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stopjpm.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
      name: 'stopjpm',
      alias: ['stopjasher', 'stopjaser'],
      category: 'broadcast',
      description: 'stop karein Process JPM',
      usage: '.stopjpm',
      example: '.stopjpm',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      if (!global.statusjpm) {
          return m.reply(`❌ *Gomen ne~* ✦\n\n> Nahi maujood hai JPM jo ho raha walking~ 🥺`)
      }
      
      global.stopjpm = true
      
      m.react('⏹️')
      await m.reply(`⏹️ *sᴛᴏᴘ ᴊᴘᴍ*\nStop kar raha hai Process JPM...`)
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
