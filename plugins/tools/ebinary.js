// cr: Abdul MD
// tools/ebinary — ek file: metadata + code feature (gabungan se engine7/plugins/tools/ebinary.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ebinary",
  "command": [
    "ebinary",
    "encodebinary",
    "text2binary"
  ],
  "category": "tools",
  "desc": "Encode Text ban gaya binary",
  "usage": ".ebinary <teks>",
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
module.exports = __hm.plugin("tools/ebinary", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ebinary.js'
  const __hmExports = {};
  /*
 Extra Features Result audit FURINA V17 → Abdul MD.
 */
  
  const pluginConfig = {
      name: 'ebinary',
      alias: ['encodebinary', 'text2binary'],
      category: 'tools',
      description: 'Encode text ban gaya binary',
      usage: '.ebinary <text>',
      example: '.ebinary Abdul MD',
      cooldown: 3,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m) {
      const text = m.text?.trim()
      if (!text) return m.reply(`Misaal: ${m.prefix}ebinary Abdul MD`)
      const result = [...text].map(char => char.charCodeAt(0).toString(2)).join(' ')
      return m.reply(result)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
