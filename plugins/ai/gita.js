// cr: Abdul MD
// ai/gita — ek file: metadata + code feature (gabungan se engine3/plugins/ai/gita.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "gita",
  "command": [
    "gita",
    "gitagpt",
    "bhagavadgita"
  ],
  "category": "ai",
  "desc": "Chat ke sath Gita GPT (Bhagavad Gita AI)",
  "usage": ".gita <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/gita", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gita.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'gita',
      alias: ['gitagpt', 'bhagavadgita'],
      category: 'ai',
      description: 'Chat ke sath Gita GPT (Bhagavad Gita AI)',
      usage: '.gita <sawal>',
      example: '.gita What is dharma?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ')
      if (!text) {
          return m.reply(`📿 *ɢɪᴛᴀ ɢᴘᴛ*\n\n> Daalein sawal\n\n\`Misaal: ${m.prefix}gita What is dharma?\``)
      }
  
      m.react('🕕')
  
      try {
          const url = `https://api.cuki.biz.id/api/ai/gita?apikey=${config.APIkey.cuki}&q=${encodeURIComponent(text)}`
          const data = await f(url)
  
          const content = data.results
  
          m.react('✅')
          await m.reply(`${content?.trim()}`)
  
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
