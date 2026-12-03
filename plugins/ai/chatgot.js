// cr: Abdul MD
// ai/chatgot — ek file: metadata + code feature (gabungan se engine1/plugins/ai/chatgot.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "chatgot",
  "command": [
    "chatgot",
    "cgot",
    "gotai"
  ],
  "category": "ai",
  "desc": "Chat AI via ChatGot (multi model)",
  "usage": ".chatgot [model] <pertanyaan>",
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
module.exports = __hm.plugin("ai/chatgot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/chatgot.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ‎✧ Name    : chatgot
  ‎✧ Category: ai
  **/
  
  const config = require("../../lib/ext/config.js")
  // sesuaikan path file mein scraper chatgot aap
  const chatgot = require("../../lib/ext/src/scraper/chatgot.js")
  
  const MODELS = ['gpt41mini', 'gpt4omini', 'gemini', 'deepseek']
  
  const pluginConfig = {
      name: 'chatgot',
      alias: ['cgot', 'gotai'],
      category: 'ai',
      description: 'Chat AI via ChatGot (multi model)',
      usage: '.chatgot [model] <sawal>',
      example: '.chatgot gemini kya wo node.js',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let text = m.text?.trim()
  
      if (!text) {
          return m.reply(
              `📦 *ᴄʜᴀᴛɢᴏᴛ* 🎤
  
  ` +
              `> Ai zaroorat hai input pehle ~ ✨
 
 ` +
              `> ${m.prefix}chatgot [model] <sawal>
  
  ` +
              `*ᴍᴏᴅᴇʟ:*
  ` +
              `> ${MODELS.join(', ')}
  
  ` +
              `*ᴄᴏɴᴛᴏʜ:*
  ` +
              `> ${m.prefix}chatgot gemini Salam`
          )
      }
  
      // agar Word pehla = naam model, istemal karein wo. Default: gpt4omini
      let model = 'gpt4omini'
      const [first, ...rest] = text.split(/\s+/)
      if (MODELS.includes(first.toLowerCase())) {
          model = first.toLowerCase()
          text = rest.join(' ').trim()
          if (!text) return m.reply(`❌ Pertanyaannya kahan? Misaal: ${m.prefix}chatgot ${model} Salam`)
      }
  
      await m.react('🕕')
  
      try {
          const result = await chatgot(text, model)
          if (!result) throw new Error('Respon khali se ChatGot')
  
          await m.react('✅')
          return m.reply(`✅ *ᴄʜᴀᴛɢᴏᴛ* 🎤✨
  
  > ${result}`)
      } catch (error) {
          console.error('[chatgot] Error:', error)
          await m.react('❌')
          return m.reply(`❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*
  
  > ${error.message}
 
 > Koshish karein dobara ya, Ai wada next take bakal zyada accha~`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
