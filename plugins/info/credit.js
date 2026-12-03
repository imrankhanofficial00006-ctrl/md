// cr: Abdul MD
// main/credit — ek file: metadata + code feature (gabungan se engine7/plugins/main/credit.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "credit",
  "command": [
    "credit"
  ],
  "category": "info",
  "desc": "Show kar raha hai credit Abdul MD.",
  "usage": ".credit",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/credit", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/credit.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'credit',
      alias: [],
      category: 'info',
      description: 'Show kar raha hai credit Abdul MD.',
      usage: '.credit',
      example: '.credit',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true,
  }
  
  async function handler(m, { sock }) {
      const text = "Abdul MD"
  
      await m.reply(text)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
