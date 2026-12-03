// cr: Abdul MD
// ai/anime-gen — ek file: metadata + code feature (gabungan se engine3/plugins/ai/anime-gen.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "anime-gen",
  "command": [
    "anime-gen",
    "animegen",
    "aianimegen",
    "genai-anime"
  ],
  "category": "ai",
  "desc": "Generate AI anime art se prompt",
  "usage": ".anime-gen <prompt>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/anime-gen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anime-gen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'anime-gen',
      alias: ['animegen', 'aianimegen', 'genai-anime'],
      category: 'ai',
      description: 'Generate AI anime art se prompt',
      usage: '.anime-gen <prompt>',
      example: '.anime-gen girl, vibrant color, smilling',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 30,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const prompt = m.text
      
      if (!prompt) {
          return m.reply(
              `🎨 *ᴀɴɪᴍᴇ ᴀʀᴛ ɢᴇɴᴇʀᴀᴛᴏʀ*\n\n` +
              `> Generate tasveer anime AI se prompt!\n\n` +
              `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
              `> \`${m.prefix}anime-gen <tafseel>\`\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> \`${m.prefix}anime-gen girl, vibrant color, smilling, yellow pink gradient hair\`\n` +
              `> \`${m.prefix}anime-gen boy, dark aesthetic, silver hair, red eyes\`\n\n` +
              `*ᴛɪᴘs:*\n` +
              `> • Istemal karein Language English\n` +
              `> • Makin detail prompt, makin accha nateeja\n` +
              `> • Add karein style: vibrant, dark, pastel, etc`
          )
      }
      
      m.react('🕕')
  
      try {
          const NEOXR_APIKEY = config.APIkey?.neoxr || ''
          const apiUrl = `https://api.neoxr.eu/api/ai-anime?q=${encodeURIComponent(prompt)}&apikey=${NEOXR_APIKEY}`
          
          const data = await f(apiUrl)
          
          if (!data?.status || !data?.data?.url) {
              m.react('❌')
              return m.reply('❌ *ɢᴀɢᴀʟ*\n\n> Failed generate Image. Thori der baad dobara try karein!')
          }
          
          const result = data.data  
          await sock.sendMedia(m.chat, result.url, null, m, {
              type: 'image'
          })
          m.react('✅')
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('☢')
          if (error.code === 'ECONNABORTED') {
              m.reply('⏱️ *ᴛɪᴍᴇᴏᴜᴛ*\n\n> Request bohot der ho gayi. Dobara try karein!')
          } else {
              m.reply(te(m.prefix, m.command, m.pushName))
          }
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
