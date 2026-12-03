// cr: Abdul MD
// maker/fakeigstory — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakeigstory.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakeigstory",
  "command": [
    "fakeigstory",
    "igstoryfake",
    "fakeigs"
  ],
  "category": "maker",
  "desc": "banayein fake Instagram Story",
  "usage": ".fakeigstory <username>|<caption>|<time>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakeigstory", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeigstory.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  // Fake Instagram Story - Zero Bot Style
  // API: https://api.zenzxz.my.id
  
  const pluginConfig = {
      name: 'fakeigstory',
      alias: ['igstoryfake', 'fakeigs'],
      category: 'maker',
      description: 'Bana raha fake Instagram Story',
      usage: '.fakeigstory <username>|<caption>|<time>',
      example: '.fakeigstory zerobot|dobara free bjir|5 minute phir',
      cooldown: 5,
      energi: 3,
      isEnabled: true
  }
  
  async function uploadUguu(buffer) {
      try {
  
          const form = new FormData()
  
          form.append('files[]', buffer, 'image.jpg')
  
          const { data } = await axios.post(
              'https://uguu.se/upload',
              form,
              {
                  headers: form.getHeaders()
              }
          )
  
          return data?.files?.[0]?.url || null
  
      } catch {
          return null
      }
  }
  
  async function handler(m, { sock }) {
  
      const text = m.args?.join(' ')
      const q = m.quoted ? m.quoted : m
      const mime = (q.msg || q).mimetype || ''
  
      if (!text) {
          return m.reply(
              `📸 *FAKE INSTAGRAM STORY*\n\n` +
              `📌 Format:\n` +
              `> ${m.prefix}fakeigstory username|caption|time\n\n` +
              `📌 Reply tasveer phir type karein:\n` +
              `> ${m.prefix}fakeigstory zerobot|hello world|5 minute phir`
          )
      }
  
      if (!mime.startsWith('image/')) {
          return m.reply(
              `⚠️ Reply tasveer ke liye banaya gaya story Instagram.`
          )
      }
  
      await sock.sendMessage(m.chat, {
          react: {
              text: '📸',
              key: m.key
          }
      })
  
      try {
  
          const args = text.split('|').map(v => v?.trim())
  
          if (args.length < 3) {
              throw new Error('Format ghalat hai.')
          }
  
          const [username, caption, time] = args
  
          const media = await q.download()
  
          const imageUrl = await uploadUguu(media)
  
          if (!imageUrl) {
              throw new Error('Nakaam upload tasveer.')
          }
  
          // endpoint fake ig story
          const api =
              `https://api.zenzxz.my.id/maker/fakeigstory?` +
              `username=${encodeURIComponent(username)}` +
              `&caption=${encodeURIComponent(caption)}` +
              `&time=${encodeURIComponent(time)}` +
              `&url=${encodeURIComponent(imageUrl)}`
  
          const { data } = await axios.get(api, {
              responseType: 'arraybuffer'
          })
  
          const buffer = Buffer.from(data)
  
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption:
                  `📸 *FAKE INSTAGRAM STORY*\n\n` +
                  `> 👤 Username: ${username}\n` +
                  `> 🕒 Time: ${time}\n\n` +
                  `✅ Story kamyab banaya gaya`
          }, {
              quoted: m
          })
  
          await sock.sendMessage(m.chat, {
              react: {
                  text: '✅',
                  key: m.key
              }
          })
  
      } catch (err) {
  
          console.error('FakeIGStory Error:', err)
  
          await sock.sendMessage(m.chat, {
              react: {
                  text: '❌',
                  key: m.key
              }
          })
  
          return m.reply(
              `❌ *Nakaam bana raha fake Instagram Story!*\n\n` +
              `> ${err.message || 'API ho raha bermasalah.'}`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
