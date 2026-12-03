// cr: Abdul MD
// ai/glm4 — ek file: metadata + code feature (gabungan se engine7/plugins/ai/glm4.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "glm4",
  "command": [
    "glm4",
    "glm",
    "glm46v"
  ],
  "category": "ai",
  "desc": "Chat ke sath GLM 4.6V",
  "usage": ".glm4 <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/glm4", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/glm4.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'glm4',
      alias: ['glm', 'glm46v'],
      category: 'ai',
      description: 'Chat ke sath GLM 4.6V',
      usage: '.glm4 <sawal>',
      example: '.glm4 Hai kya haal hai?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.text
      if (!text) {
          return m.reply(`🌐 *ɢʟᴍ 4.6ᴠ*\n\n> Daalein sawal\n\n\`Misaal: ${m.prefix}glm4 Hai kya haal hai?\``)
      }
      
      m.react('🕕')
      
      try {
          const url = `https://api.nexray.web.id/ai/glm?text=${encodeURIComponent(text)}&model=glm-4.6`
          const data = await f(url)
              
          const content = data.result
          
          m.react('✅')
          await m.reply(`${content}`)
          
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
