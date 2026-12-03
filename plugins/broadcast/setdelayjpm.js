// cr: Abdul MD
// jpm/setdelayjpm — ek file: metadata + code feature (gabungan se engine1/plugins/jpm/setdelayjpm.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "setdelayjpm",
  "command": [
    "setdelayjpm",
    "delayjpm",
    "jedajpm",
    "setjedajpm"
  ],
  "category": "broadcast",
  "desc": "Set karein pause deliver bhejein JPM Group mein",
  "usage": ".setdelayjpm <ms>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/jpm").split('\\').join('/')
module.exports = __hm.plugin("jpm/setdelayjpm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setdelayjpm.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'setdelayjpm',
      alias: ['delayjpm', 'jedajpm', 'setjedajpm'],
      category: 'broadcast',
      description: 'Set karein pause deliver bhejein JPM Group mein',
      usage: '.setdelayjpm <ms>',
      example: '.setdelayjpm 3000',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const input = m.text?.trim()
      const current = db.setting('jedaJpm') || 5000
  
      if (!input) {
          return sock.sendMessage(m.chat, {
              text: `⏱️ *ᴊᴘᴍ ᴅᴇʟᴀʏ*\n\n` +
                  `> Delay waqt ye: *${current}ms* (${(current / 1000).toFixed(1)}s)\n\n` +
                  `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
                  `> \`${m.prefix}setdelayjpm <ms>\`\n\n` +
                  `*ᴄᴏɴᴛᴏʜ:*\n` +
                  `> \`${m.prefix}setdelayjpm 3000\` → 3 second\n` +
                  `> \`${m.prefix}setdelayjpm 5000\` → 5 second\n` +
                  `> \`${m.prefix}setdelayjpm 10000\` → 10 second\n\n` +
                  `> Range: *1000ms - 30000ms*`,
              interactiveButtons: [
                  {
                      name: 'quick_reply',
                      buttonParamsJson: JSON.stringify({
                          display_text: '⏱️ 3 second',
                          id: `${m.prefix}setdelayjpm 3000`
                      })
                  },
                  {
                      name: 'quick_reply',
                      buttonParamsJson: JSON.stringify({
                          display_text: '⏱️ 5 second',
                          id: `${m.prefix}setdelayjpm 5000`
                      })
                  },
                  {
                      name: 'quick_reply',
                      buttonParamsJson: JSON.stringify({
                          display_text: '⏱️ 10 second',
                          id: `${m.prefix}setdelayjpm 10000`
                      })
                  }
              ]
          }, { quoted: m })
      }
  
      const ms = parseInt(input)
  
      if (isNaN(ms) || ms < 1000 || ms > 30000) {
          return m.reply(`❌ *Ehh~* Delay zaroori hai darmiyan *1000ms* (1s) pahunch gaya *30000ms* (30s)~ 🥺`)
      }
  
      db.setting('jedaJpm', ms)
  
      return sock.sendMessage(m.chat, {
          text: `✅ *ᴅᴇʟᴀʏ ᴊᴘᴍ ᴅɪᴜʙᴀʜ*\n\n` +
              `> Pehle wala: *${current}ms* (${(current / 1000).toFixed(1)}s)\n` +
              `> Abhi: *${ms}ms* (${(ms / 1000).toFixed(1)}s)\n\n` +
              `> Estimasi ${100} group: *${Math.ceil((100 * ms) / 60000)} minute*`,
          interactiveButtons: [
              {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({
                      display_text: '📢 Test JPM',
                      id: `${m.prefix}jpm`
                  })
              }
          ]
      }, { quoted: m })
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
