// cr: Abdul MD
// tools/fliptext — ek file: metadata + code feature (gabungan se engine7/plugins/tools/fliptext.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fliptext",
  "command": [
    "fliptext",
    "baliktext"
  ],
  "category": "tools",
  "desc": "Flip arrangement Text",
  "usage": ".fliptext <teks>",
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
module.exports = __hm.plugin("tools/fliptext", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fliptext.js'
  const __hmExports = {};
  /*
 ╔══════════════════════════════════════════════╗
 ║ 👑 Abdul MD 𝑴𝑫 〽️ ║
 ╚══════════════════════════════════════════════╝
 
 Extra Features Result audit FURINA V17 → Abdul MD.
 */
  
  const pluginConfig = {
      name: 'fliptext',
      alias: ['baliktext'],
      category: 'tools',
      description: 'Flip arrangement text',
      usage: '.fliptext <text>',
      example: '.fliptext Abdul MD',
      cooldown: 3,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m) {
      const text = m.text?.trim()
      if (!text) return m.reply(`Misaal: ${m.prefix}fliptext Abdul MD`)
      const flipped = [...text].reverse().join('')
      return m.reply(`「 FLIP TEXT 」\n\n• Normal :\n${text}\n\n• Flip :\n${flipped}`)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
