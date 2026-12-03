// cr: Abdul MD
// owner/toggleenergi — ek file: metadata + code feature (gabungan se engine1/plugins/owner/toggleenergi.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "toggle-energi",
  "command": [
    "toggle-energi",
    "tglenergy",
    "unlimit"
  ],
  "category": "owner",
  "desc": "⚡ Set karein kya user zaroorat hai Energy ya gratisan!",
  "usage": ".toggle-energi <on/off>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/toggleenergi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/toggleenergi.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  
  const pluginConfig = {
      name: 'toggle-energi',
      alias: ['tglenergy', 'unlimit'],
      category: 'owner',
      description: '⚡ Set karein kya user zaroorat hai taqat ya gratisan!',
      usage: '.toggle-taqat <on/off>',
      isOwner: true,
      isEnabled: true
  }
  
  async function handler(m, { sock, config }) {
      const toggle = m.args[0]?.toLowerCase()
  
      if (!['on', 'off'].includes(toggle)) return m.reply('⚡ Senpai, chunein `on` (istemal karein limit) ya `off` (unlimited) ya!')
  
      const newValue = toggle === 'on'
      try {
          const configPath = path.join(process.cwd(), 'config.js')
          let content = fs.readFileSync(configPath, 'utf8')
          
          // Regex sirf ke liye part taqat: { on hai: ... }
          content = content.replace(/(energi:\s*{[\s\S]*?enabled:\s*)(true|false)/, `$1${newValue}`)
          fs.writeFileSync(configPath, content)
          config.energi.enabled = newValue
  
          const msg = newValue 
              ? '⚡ System Energy ACTIVE! User zaroori hemat-hemat ya~ 💎' 
              : '🌈 Yay! System Energy INACTIVE! Sab kuch Free ke liye tamam log~ 💖'
          
          m.reply(msg)
      } catch (e) {
          m.reply(`⚠️ *Eh eh~* Nakaam change System taqat, Senpai..~ 🌸`)
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
