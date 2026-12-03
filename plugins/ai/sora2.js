// cr: Abdul MD
// ai/sora2 — ek file: metadata + code feature (gabungan se engine7/plugins/ai/sora2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sora2",
  "command": ["sora"],
  "category": "ai",
  "desc": "change karein Image ban gaya video (Sora 2)",
  "usage": ".sora <prompt>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 20,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/sora2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sora2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const pluginConfig = {
      name: 'sora2',
      alias: ['sora'],
      category: 'ai',
      description: 'Tabdeel karein tasveer ban gaya video (Sora 2)',
      usage: '.sora <prompt>',
      example: '.sora anime cinematic',
      cooldown: 20,
      energi: 1,
      isEnabled: true
  }
  
  let antiSpam = new Set()        
  async function handler(m, { sock }) {
      const text = m.args.join(' ')
      if (!text) {
          return m.reply(
              `🎬 *SORA 2 – Image to Video*\n\n` +
              `Misaal:\n\`${m.prefix}sora anime cinematic\``
          )
      }
  
      if (antiSpam.has(m.sender)) {
          m.react('😀')
          return m.reply(`*Abhi bhi Maujood hai PROCESS Jo Abhi nahi Khatam, Meherbani kar ke MEIN Intezar karein!*`)
      }
      m.react('⏳')
      m.reply(`⏳ *NOTE*\n\n> Ye lagta hai bakal pahunch gaya 5 minute an, toh meherbani kar ke mein intezar karein yahh.`)
      
      antiSpam.add(m.sender)
      let result
      try {
          const { data } = await axios.get(`https://fgsi.dpdns.org/api/ai/sora2?apikey=${(global.apiKeys && global.apiKeys.fgsi) || ''}&prompt=${encodeURIComponent(text)}&ratio=landscape&enhancePrompt=true`, {
              headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
              }
          })
  
          const pollUrl = data.data.pollUrl
  
          while (true) {
              const pollRes = await axios.get(pollUrl)
              if (pollRes.data.data?.status == 'Success') {
                  result = {
                      videoUrl: pollRes.data.data.result.resultUrls[0],
                      text_enhanced: pollRes.data.data.result.prompt_optimized
                  }
                  antiSpam.delete(m.sender)
                  break
              }
              await new Promise(resolve => setTimeout(resolve, 20000))
          }
  
          await sock.sendMessage(
              m.chat,
              {
                  video: { url: result.videoUrl },
                  caption:
                      `✅ *Video kamyab banaya gaya!*\n\n` +
                      `📝 *Prompt:* ${text}\n` +
                      `🎬 *Model:* Sora 2 text to Video\n\n` +
                      `📝 *Prompt:* ${result.text_enhanced}`
              },
              { quoted: m }
          )
      } catch (e) {
          antiSpam.delete(m.sender)
          m.reply(`❌ Error: ${e.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
