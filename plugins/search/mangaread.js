// cr: Abdul MD
// talash/mangaread — ek file: metadata + code feature (gabungan se engine7/plugins/talash/mangaread.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mangaread",
  "command": [
    "mangaread",
    "mread",
    "readmanga",
    "bacamanga"
  ],
  "category": "search",
  "desc": "Read karta hai manga se Shinigami",
  "usage": ".mangaread <url atau id>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 5,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/mangaread", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mangaread.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'mangaread',
      alias: ['mread', 'readmanga', 'bacamanga'],
      category: 'search',
      description: 'Read karta hai manga se Shinigami',
      usage: '.mangaread <url ya id>',
      example: '.mangaread https://g.shinigami.asia/chapter/0a338442-9b00-4c4a-b80e-93ce34cd0cd0',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 5,
      isEnabled: true
  }
  
  const BASE_URL = 'https://api.shngm.io'
  const WEB_URL = 'https://g.shinigami.asia'
  const TIMEOUT = 30000
  
  function getUuid(input) {
      const text = String(input || '').trim()
      const uuid = text.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)
      return uuid ? uuid[0] : null
  }
  
  function isChapterUrl(input) {
      return String(input || '').includes('/chapter/')
  }
  
  function makeChapterUrl(chapterId) {
      return chapterId ? `${WEB_URL}/chapter/${chapterId}` : null
  }
  
  function makeChapterTitle(data) {
      const number = data.chapter_number ?? null
      const title = String(data.chapter_title || '').trim()
  
      if (number && title) return `Chapter ${number} - ${title}`
      if (number) return `Chapter ${number}`
      if (title) return title
      return null
  }
  
  function formatNumber(num) {
      if (!num) return '0'
      return num.toLocaleString()
  }
  
  async function handler(m, { sock }) {
      const args = m.text?.trim().split(/\s+/)
      const input = args[0]
  
      if (!input) {
          return m.reply(
              `📖 *MANGA READ - Abdul MD* 📖\n\n` +
              `💫 *"He~ chahte hain read karein manga kya darling?"* 💫\n\n` +
              `📌 *Istemal ka tareeqa:*\n` +
              `> ${m.prefix}mangaread <url ya id>\n\n` +
              `📝 *Misaal:*\n` +
              `> ${m.prefix}mangaread https://g.shinigami.asia/chapter/0a338442-9b00-4c4a-b80e-93ce34cd0cd0\n` +
              `> ${m.prefix}mangaread 0a338442-9b00-4c4a-b80e-93ce34cd0cd0\n\n` +
              `🌸 *Yosh! Himmmat!* 🌸`
          )
      }
  
      const chapterId = getUuid(input)
  
      if (!chapterId) {
          return m.reply(`❌ *Chapter ID nahi mila!*\n\n> "He~ wo nahi hai link jo sahi darling~ 🗿"`)
      }
  
      await m.reply(`⏳ *Fetch kar raha hai chapter...*\n\n📖 *ID:* ${chapterId}\n\n> "Thora intezar karein darling~ 🦋"`)
  
      try {
          const res = await axios.get(`${BASE_URL}/v1/chapter/detail/${chapterId}`, {
              timeout: TIMEOUT,
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:151.0) Gecko/20100101 Firefox/151.0',
                  'Accept': 'application/json',
                  'Accept-Language': 'en-US,en;q=0.9',
                  'Referer': `${WEB_URL}/`,
                  'Origin': WEB_URL,
                  'Content-Type': 'application/json'
              },
              validateStatus: () => true
          })
  
          const json = res.data
  
          if (!json || typeof json !== 'object' || json.retcode !== 0) {
              return m.reply(`❌ *Nakaam fetch kar raha hai chapter!*\n\n> "He~ maujood hai Issue ye darling~ 🗿"`)
          }
  
          const data = json.data || {}
          const images = []
  
          const base = data.base_url || data.base_url_low || null
          const path = data.chapter?.path || ''
          const files = Array.isArray(data.chapter?.data) ? data.chapter.data : []
  
          if (base && path && files.length > 0) {
              for (let i = 0; i < files.length; i++) {
                  images.push({
                      page: i + 1,
                      url: `${base}${path}${files[i]}`
                  })
              }
          }
  
          const title = makeChapterTitle(data) || `Chapter ${data.chapter_number || 'N/A'}`
          const prevUrl = data.prev_chapter_id ? makeChapterUrl(data.prev_chapter_id) : null
          const nextUrl = data.next_chapter_id ? makeChapterUrl(data.next_chapter_id) : null
  
          let caption = `📖 *MANGA READER* 📖\n\n`
          caption += `┌─〔 📝 *Maloomat* 〕─📖\n`
          caption += `│ 📛 *Title:* ${title}\n`
          caption += `│ 📊 *Chapter:* ${data.chapter_number || 'N/A'}\n`
          caption += `│ 👁️ *Views:* ${formatNumber(data.view_count)}\n`
          caption += `│ 📅 *Release:* ${data.release_date || 'N/A'}\n`
          caption += `│ 📄 *Total Pages:* ${images.length}\n`
          caption += `└─────────────────────────\n\n`
  
          if (prevUrl) {
              caption += `⬅️ *Prev Chapter:* ${prevUrl}\n`
          }
          if (nextUrl) {
              caption += `➡️ *Next Chapter:* ${nextUrl}\n`
          }
  
          caption += `\n💬 *Abdul MD:* "Ye dia darling~ 🗿"\n`
          caption += `🌸 *Mubarak read karta hai!* 🌸`
  
          // Bhejein tasveer pehla ke taur par preview + info
          if (images.length > 0) {
              try {
                  const imgRes = await axios.get(images[0].url, {
                      responseType: 'arraybuffer',
                      timeout: 15000
                  })
                  await sock.sendMessage(m.chat, {
                      image: Buffer.from(imgRes.data),
                      caption: caption
                  }, { quoted: m })
              } catch {
                  await m.reply(caption + `\n\n⚠️ *Preview tasveer nakaam loaded, lekin link neeche sakta hai opened.*`)
              }
          } else {
              await m.reply(caption + `\n\n⚠️ *Nahi maujood hai tasveer di chapter ye.*`)
          }
  
          // Bhejein link ke sab Page (opsional, bohot zyada hai)
          if (images.length > 0 && images.length <= 10) {
              let pageLinks = `\n📸 *All Pages:*\n`
              for (const img of images) {
                  pageLinks += `${img.page}. ${img.url}\n`
              }
              await m.reply(pageLinks)
          }
  
      } catch (err) {
          console.error('[MangaRead Error]', err)
          await m.reply(
              `❌ *Error!*\n\n` +
              `> "He~ maujood hai jo ghalat ye darling~ 🗿"\n\n` +
              `📝 *Error:* ${err.message}\n\n` +
              `💬 Baad mein dobara koshish karein ya~ 🌸`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
