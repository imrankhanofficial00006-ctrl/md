// cr: Abdul MD
// maker/fakegroup — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakegroup.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakegroup",
  "command": [
    "fakegroup",
    "fgc"
  ],
  "category": "maker",
  "desc": "banayein fake Display Group WhatsApp",
  "usage": ".fakegroup <url|title|member|time>",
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
module.exports = __hm.plugin("maker/fakegroup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakegroup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  // Fake Group - Zero Bot Style
  // API: https://api.zenzxz.my.id
  
  const pluginConfig = {
      name: 'fakegroup',
      alias: ['fgc'],
      category: 'maker',
      description: 'Bana raha fake Display group WhatsApp',
      usage: '.fakegroup <url|title|member|time>',
      example: '.fakegroup https://img.jpg|Zero Squad|256 members|12:30',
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
              `👥 *FAKE GROUP GENERATOR*\n\n` +
              `📌 Format:\n` +
              `> ${m.prefix}fakegroup url|title|member|time\n\n` +
              `📌 Reply tasveer:\n` +
              `> ${m.prefix}fakegroup title|member|time`
          )
      }
  
      await sock.sendMessage(m.chat, {
          react: {
              text: '🕒',
              key: m.key
          }
      })
  
      try {
  
          let url, title, member, time
  
          const args = text.split('|').map(v => v?.trim())
  
          // istemal karein url seedha
          if (args.length === 4) {
  
              ;[url, title, member, time] = args
  
          // reply tasveer
          } else if (args.length === 3) {
  
              if (!mime.startsWith('image/')) {
                  throw new Error('Reply tasveer ke liye banaya gaya Photo group.')
              }
  
              ;[title, member, time] = args
  
              const media = await q.download()
  
              url = await uploadUguu(media)
  
              if (!url) {
                  throw new Error('Nakaam upload tasveer.')
              }
  
          } else {
  
              throw new Error(
                  `Format ghalat hai!\n\n` +
                  `Contoh:\n` +
                  `> ${m.prefix}fakegroup Zero Squad|256 members|12:30`
              )
          }
  
          const api =
              `https://api.zenzxz.my.id/maker/fakegroup?` +
              `url=${encodeURIComponent(url)}` +
              `&title=${encodeURIComponent(title)}` +
              `&number=${encodeURIComponent(member)}` +
              `&time=${encodeURIComponent(time)}`
  
          const { data } = await axios.get(api, {
              responseType: 'arraybuffer'
          })
  
          const buffer = Buffer.from(data)
  
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption:
                  `👥 *FAKE GROUP Kamyab Banaya gaya*\n\n` +
                  `> 🏷️ Naam: ${title}\n` +
                  `> 👤 Member: ${member}\n` +
                  `> 🕒 Time: ${time}`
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
  
          console.error('FakeGroup Error:', err)
  
          await sock.sendMessage(m.chat, {
              react: {
                  text: '❌',
                  key: m.key
              }
          })
  
          return m.reply(
              `❌ *Nakaam bana raha fake group!*\n\n` +
              `> ${err.message || 'API ho raha bermasalah.'}`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
