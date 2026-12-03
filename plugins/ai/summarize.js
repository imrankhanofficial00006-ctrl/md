// cr: Abdul MD
// ai/summarize — ek file: metadata + code feature (gabungan se engine1/plugins/ai/summarize.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "summarize",
  "command": [
    "summarize",
    "sum",
    "tldr",
    "rangkum"
  ],
  "category": "ai",
  "desc": "Rangkum artikel se URL, Text lamba, ya reply Message",
  "usage": ".summarize <url/teks> ya reply Message lamba",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/summarize", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/summarize.js'
  const module = { exports: {} }; const exports = module.exports;
  const { f } = require("../../lib/ext/src/lib/undici.js")
  const axios = require('axios')
  
  const pluginConfig = {
      name: 'summarize',
      alias: ['sum', 'ringkas', 'tldr', 'rangkum'],
      category: 'ai',
      description: 'Rangkum artikel se URL, text lamba, ya reply paigham',
      usage: '.summarize <url/text> ya reply paigham lamba',
      example: '.summarize https://detik.com/artikel/xxx | .summarize Text lamba...',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 2,
      isEnabled: true
  }
  
  // ── Deteksi kya string hai URL ─────────────────────────────────────────
  function isUrl(str) {
      try {
          const url = new URL(str)
          return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
          return false
      }
  }
  
  // ── Fetch & ekstrak text se URL (baghair browser) ─────────────────────────────
  async function fetchArticleText(url) {
      const res = await axios.get(url, {
          timeout: 15000,
          headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml'
          },
          maxContentLength: 5 * 1024 * 1024  // max 5MB
      })
  
      const html = res.data
  
      // Strip HTML tags & ekstrak text saaf
      let text = html
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/\s{2,}/g, ' ')
          .trim()
  
      // Lein max 4000 Character taake nahi overlimit AI
      if (text.length > 4000) text = text.substring(0, 4000) + '...'
  
      return text
  }
  
  // ── Panggil AI banayein rangkum ───────────────────────────────────────────────────
  async function callAI(content, sourceType) {
      const prompt = `Aap hai Abdul MD, idol intelligent jo sakta hai merangkum Content ke sath accha~
 
 Rangkum ${sourceType} neeche diye gaye mein format jo interesting:
 - 📌 Topik bunyadi (1 Sentence)
 - 🔑 Points-Points important (3-5 Points, har Points 1-2 Sentence)
 - 💡 Conclusion singkat (1-2 Sentence)
 
 Istemal karein Language Indonesia jo natural aur asaan dipahami. Mat bohot zyada formal~
 
 Content:
 ${content}`
  
      // Koshish karein nexray GPT-4o pehle
      try {
          const data = await f(`https://api.nexray.web.id/ai/chatgpt?text=${encodeURIComponent(prompt)}&model=gpt-4o`)
          if (data?.result) return data.result
      } catch {}
  
      // Fallback DeepSeek
      try {
          const data = await f(`https://api.nexray.web.id/ai/deepseek?text=${encodeURIComponent(prompt)}`)
          if (data?.result) return data.result
      } catch {}
  
      throw new Error('Sab AI endpoint nakaam')
  }
  
  async function handler(m, { sock }) {
      const args   = m.args || []
      const text   = args.join(' ').trim()
      const quoted = m.quoted
  
      // ── Validasi input ────────────────────────────────────────────────────────
      if (!text && !quoted) {
          return m.reply(
              `📝 *sᴜᴍᴍᴀʀɪᴢᴇ*\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ 🔗 URL artikel:\n` +
              `┃    \`${m.prefix}summarize https://second.com/...\`\n` +
              `┃\n` +
              `┃ 📄 Text seedha:\n` +
              `┃    \`${m.prefix}summarize text lamba...\`\n` +
              `┃\n` +
              `┃ 💬 Paigham ko reply karein lamba:\n` +
              `┃    reply paigham + \`${m.prefix}summarize\`\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `> Support: artikel web, text normal, reply paigham~ ✨`
          )
      }
  
      m.react('🕕')
  
      try {
          let content    = ''
          let sourceType = 'Text'
          let sourceInfo = ''
  
          // ── Mode 1: URL ───────────────────────────────────────────────────────
          if (text && isUrl(text.split(' ')[0])) {
              const url = text.split(' ')[0]
              sourceType = 'artikel'
              sourceInfo = `🔗 *URL:* ${url}`
  
              await m.reply(`🌐 *Fetch kar raha hai Content artikel...*\n\n> Sabar ya~ Ai dobara read karein artikelnya pehle! 💖`)
  
              try {
                  content = await fetchArticleText(url)
              } catch (err) {
                  return m.reply(
                      `❌ *Nakaam fetch kar raha hai artikel~*\n\n` +
                      `> ${err.message}\n\n` +
                      `> Koshish karein paste text artikelnya seedha ya~`
                  )
              }
  
              if (content.length < 100) {
                  return m.reply(
                      `⚠️ *Content bohot chota hai~*\n\n` +
                      `> Artikel ye shayad zaroorat hai login ya JS rendering\n` +
                      `> Koshish karein copy-paste teksnya seedha~`
                  )
              }
  
          // ── Mode 2: Paigham ko reply karein ───────────────────────────────────────────────
          } else if (quoted && !text) {
              const quotedText = quoted.text || quoted.caption || ''
              if (!quotedText || quotedText.length < 50) {
                  return m.reply(
                      `⚠️ *Paigham jo mein-reply bohot chota hai~*\n\n` +
                      `> Min 50 Character taake Ai sakta hai rangkum ke sath accha~`
                  )
              }
              content    = quotedText
              sourceType = 'Message'
              sourceInfo = `💬 *Source:* Paigham jo mein-reply`
  
          // ── Mode 3: Text seedha ─────────────────────────────────────────────
          } else {
              content    = text
              sourceType = 'Text'
              sourceInfo = `📄 *Source:* Text seedha`
  
              if (content.length < 50) {
                  return m.reply(
                      `⚠️ *Text bohot chota hai~*\n\n` +
                      `> Min 50 Character taake Ai sakta hai rangkum ke sath accha~\n` +
                      `> Ya bhejein URL artikel~`
                  )
              }
          }
  
          // ── Panggil AI ────────────────────────────────────────────────────────
          const result = await callAI(content, sourceType)
  
          m.react('✅')
          await m.reply(
              `📝 *ʀᴀɴɢᴋᴜᴍᴀɴ ᴀɪ*\n` +
              `${sourceInfo}\n\n` +
              `${result}\n\n` +
              `> ✨ *Dirangkum ki taraf se Abdul MD~ 💖*`
          )
  
      } catch (err) {
          m.react('❌')
          await m.reply(
              `❌ *ɢᴀɢᴀʟ ᴍᴇʀᴀɴɢᴋᴜᴍ~*\n\n` +
              `> ${err.message}\n\n` +
              `> Koshish karein dobara ya~ 🙏`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
