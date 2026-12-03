// cr: Abdul MD
// misc/notifberita — ek file: metadata + code feature (gabungan se engine2/plugins/misc/notifberita.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "intervalberita",
    "notifberita",
    "setberita"
  ],
  "category": "tools",
  "owner": false,
  "group": true,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature notifberita (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/misc").split('\\').join('/')
module.exports = __hm.plugin("misc/notifberita", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifberita.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  const delay = ms => new Promise(r => setTimeout(r, ms))
  if (!global.beritaInterval) global.beritaInterval = new Map()
  
  class DetikNews {
    constructor() {
      this.baseUrl = 'https://www.detik.com'
      this.headers = {
        'user-agent': 'Mozilla/5.0',
        referer: 'https://www.detik.com/',
        origin: 'https://www.detik.com/',
        accept: '*/*'
      }
    }
  
    async populer() {
      const { data } = await axios.get(this.baseUrl + '/terpopuler', { headers: this.headers })
      const $ = cheerio.load(data)
      let results = []
  
      $('.list-content__item').each((i, el) => {
        let title = $(el).find('.media__title').text().trim()
        let link = $(el).find('a').attr('href')
        let time = $(el).find('.media__date').text().trim()
        let image = $(el).find('img').attr('src')
  
        if (title && link) results.push({
          no: i + 1,
          judul: title,
          jam: time,
          url: link,
          image
        })
      })
  
      return results
    }
  
    async search(query) {
      const url = `${this.baseUrl}/search/searchall?query=${encodeURIComponent(query)}`
      const { data } = await axios.get(url, { headers: this.headers })
      const $ = cheerio.load(data)
      let results = []
  
      $('.list-content__item').each((i, el) => {
        let title = $(el).find('.media__title').text().trim()
        let link = $(el).find('.media__title a').attr('href')
        let time = $(el).find('.media__date span').attr('title') || $(el).find('.media__date').text().trim()
        let image = $(el).find('.media__image img').attr('src')
  
        if (title && link) results.push({
          no: i + 1,
          judul: title,
          jam: time,
          url: link,
          image
        })
      })
  
      return results
    }
  }
  
  async function sendBerita(conn, jid) {
    let chat = global.db.data.chats[jid]
    if (!chat?.notifberita?.status) return
  
    try {
      const detik = new DetikNews()
      let keyword = chat.notifberita.keyword || 'populer'
      let results = keyword === 'populer'
        ? await detik.populer()
        : await detik.search(keyword)
  
      if (!results.length) return
  
      let berita = results[0]
      if (chat.notifberita.lastUrl === berita.url) return
  
      chat.notifberita.lastUrl = berita.url
  
      let teks = `乂 *NOTIFICATION NEWS Second*
 
 📰 *Unwan:* ${berita.judul}
  🕒 *Waqt:* ${berita.jam || '-'}
  🔍 *Mode:* ${keyword}
  
  🔗 ${berita.url}`
  
      if (berita.image) {
        await conn.sendMessage(jid, {
          image: { url: berita.image },
          caption: teks
        })
      } else {
        await conn.sendMessage(jid, { text: teks })
      }
    } catch (e) {
      console.log('Notif News Error:', e)
    }
  }
  
  function startBerita(conn, jid) {
    let chat = global.db.data.chats[jid]
    if (!chat?.notifberita?.status) return
  
    if (global.beritaInterval.has(jid)) {
      clearInterval(global.beritaInterval.get(jid))
      global.beritaInterval.delete(jid)
    }
  
    let menit = chat.notifberita.interval || 30
    let timer = setInterval(() => {
      sendBerita(conn, jid)
    }, menit * 60 * 1000)
  
    global.beritaInterval.set(jid, timer)
  }
  
  let handler = async (m, { conn, text, command, usedPrefix, isAdmin, isOwner }) => {
    if (!m.isGroup) return m.reply('Feature ye sirf group.')
    if (!isAdmin && !isOwner) return m.reply('Sirf admin ke liye hai group.')
  
    let chat = global.db.data.chats[m.chat]
    if (!chat.notifberita) {
      chat.notifberita = {
        status: false,
        keyword: 'populer',
        interval: 30,
        lastUrl: ''
      }
    }
  
    if (command === 'notifberita') {
      if (!text) {
        return m.reply(`乂 *NOTIF NEWS Second*
 
 ${usedPrefix}notifberita on
  ${usedPrefix}notifberita off
  ${usedPrefix}notifberita status
  ${usedPrefix}setberita populer
  ${usedPrefix}setberita teknologi
  ${usedPrefix}intervalberita 30`)
      }
  
      if (text === 'on') {
        chat.notifberita.status = true
        startBerita(conn, m.chat)
        await sendBerita(conn, m.chat)
        return m.reply('✅ Notification News group kamyab enabled.')
      }
  
      if (text === 'off') {
        chat.notifberita.status = false
        if (global.beritaInterval.has(m.chat)) {
          clearInterval(global.beritaInterval.get(m.chat))
          global.beritaInterval.delete(m.chat)
        }
        return m.reply('✅ Notification News group kamyab turned OFF.')
      }
  
      if (text === 'status') {
        return m.reply(`乂 *STATUS NOTIF NEWS*
 
 Status: ${chat.notifberita.status ? 'Active' : 'Dead'}
  Keyword: ${chat.notifberita.keyword}
  Interval: ${chat.notifberita.interval} minute`)
      }
    }
  
    if (command === 'setberita') {
      if (!text) return m.reply(`Misaal:\n${usedPrefix}setberita populer\n${usedPrefix}setberita teknologi`)
      chat.notifberita.keyword = text.toLowerCase()
      chat.notifberita.lastUrl = ''
      return m.reply(`✅ Keyword News tabdeel kiya gaya ke: *${text}*`)
    }
  
    if (command === 'intervalberita') {
      let menit = parseInt(text)
      if (!menit || menit < 5) return m.reply('Min interval 5 minute.')
  
      chat.notifberita.interval = menit
      if (chat.notifberita.status) startBerita(conn, m.chat)
  
      return m.reply(`✅ Interval News tabdeel kiya gaya ke *${menit} minute*.`)
    }
  }
  
  handler.all = async function () {
    const conn = this
    if (!global.db?.data?.chats) return
  
    for (let jid of Object.keys(global.db.data.chats)) {
      let chat = global.db.data.chats[jid]
      if (chat?.notifberita?.status && !global.beritaInterval.has(jid)) {
        startBerita(conn, jid)
        await delay(500)
      }
    }
  }
  
  handler.help = ['notifberita', 'setberita', 'intervalberita']
  handler.tags = ['group']
  handler.command = /^(notifberita|setberita|intervalberita)$/i
  handler.group = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
