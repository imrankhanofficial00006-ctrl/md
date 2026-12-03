// cr: Abdul MD
// tools/dbinary — ek file: metadata + code feature (gabungan se engine7/plugins/tools/dbinary.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "dbinary",
  "command": [
    "dbinary",
    "decodebinary",
    "binary2text"
  ],
  "category": "tools",
  "desc": "Decode binary ban gaya Text",
  "usage": ".dbinary <binary>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/dbinary", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dbinary.js'
  const __hmExports = {};
  /*
 Extra Features Result audit FURINA V17 → Abdul MD.
 */
  
  const pluginConfig = {
      name: 'dbinary',
      alias: ['decodebinary', 'binary2text'],
      category: 'tools',
      description: 'Decode binary ban gaya text',
      usage: '.dbinary <binary>',
      example: '.dbinary 1001001 110110 110',
      cooldown: 3,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m) {
      const text = m.text?.trim()
      if (!text) return m.reply(`Misaal: ${m.prefix}dbinary 1000001 1000010`)
      const chunks = text.split(/\s+/)
      if (!chunks.every(x => /^[01]+$/.test(x))) return m.reply('❌ Format binary ghalat hai.')
      try {
          const result = chunks.map(x => String.fromCharCode(parseInt(x, 2))).join('')
          return m.reply(result || '❌ Binary empty.')
      } catch {
          return m.reply('❌ Nakaam decode binary.')
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
