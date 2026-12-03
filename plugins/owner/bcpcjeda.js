// cr: Abdul MD
// owner/bcpcjeda — ek file: metadata + code feature (gabungan se engine3/plugins/owner/bcpcjeda.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "bcpcjeda",
  "command": [
    "bcpcjeda",
    "delaybcpc",
    "jedabcpc",
    "setjedabcpc"
  ],
  "category": "owner",
  "desc": "Set karein pause broadcast private chat",
  "usage": ".bcpcjeda <waktu> (example: 5s, 2m, 1h)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/bcpcjeda", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bcpcjeda.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: 'bcpcjeda',
    alias: ['delaybcpc', 'jedabcpc', 'setjedabcpc'],
    category: 'owner',
    description: 'Set karein pause broadcast private chat',
    usage: '.bcpcjeda <waqt> (misaal: 5s, 2m, 1h)',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
  }
  
  function parseDelay(input) {
    if (!input) return null
    const match = input.match(/^(\d+)(s|m|h|d)$/i)
    if (!match) return null
    const val = parseInt(match[1])
    const unit = match[2].toLowerCase()
    switch (unit) {
      case 's': return val * 1000
      case 'm': return val * 60 * 1000
      case 'h': return val * 60 * 60 * 1000
      case 'd': return val * 24 * 60 * 60 * 1000
      default: return null
    }
  }
  
  function formatDelay(ms) {
    if (ms >= 86400000) return `${(ms / 86400000).toFixed(0)} Day`
    if (ms >= 3600000) return `${(ms / 3600000).toFixed(0)} jam`
    if (ms >= 60000) return `${(ms / 60000).toFixed(0)} minute`
    return `${(ms / 1000).toFixed(0)} second`
  }
  
  async function handler(m) {
    const db = getDatabase()
    const input = m.text?.trim()
    const current = db.setting('jedaBcpc') || 5000
  
    if (!input) {
      return m.reply(
        `⏱️ *PAUSE BROADCAST PRIVATE*\n\n` +
        `Pause waqt ye: *${formatDelay(current)}* (${current}ms)\n\n` +
        `*METHOD Istemal karein:*\n` +
        `> \`${m.prefix}bcpcjeda <number><satuan>\`\n\n` +
        `*SATUAN:*\n` +
        `• \`s\` — second\n• \`m\` — minute\n• \`h\` — ghanta\n• \`d\` — din\n\n` +
        `*CONTOH:*\n` +
        `> \`${m.prefix}bcpcjeda 5s\` → 5 second\n` +
        `> \`${m.prefix}bcpcjeda 2m\` → 2 minute\n` +
        `> \`${m.prefix}bcpcjeda 1h\` → 1 ghanta`
      )
    }
  
    const ms = parseDelay(input)
    if (!ms || ms < 1000) {
      return m.reply('❌ Format ghalat hai. Misaal: `5s`, `2m`, `1h`, `1d`')
    }
  
    const prev = current
    db.setting('jedaBcpc', ms)
  
    return m.reply(
      `✅ *Pause broadcast private tabdeel kiya gaya*\n\n` +
      `Pehle wala: *${formatDelay(prev)}*\n` +
      `Abhi: *${formatDelay(ms)}*`
    )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
