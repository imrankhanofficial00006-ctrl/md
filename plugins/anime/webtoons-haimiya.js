// cr: Abdul MD
// anime/webtoons — ek file: metadata + code feature (gabungan se engine1/plugins/anime/webtoons.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "webtoons",
  "command": [
    "webtoons",
    "wt"
  ],
  "category": "anime",
  "desc": "Webtoons WA + PDF + Category filter",
  "usage": ".webtoons search <judul> [original|canvas]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/webtoons", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/webtoons.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios')
  const cheerio = require('cheerio')
  const fs = require('fs')
  const path = require('path')
  let PDFDocument
  
  try {
      PDFDocument = require('pdfkit')
  } catch {
      console.log('[Webtoons] pdfkit abhi nahi di install!')
  }
  
  const { finished } = require('stream/promises')
  const TMP_DIR = path.join(__dirname, '../../tmp')
  
  // ================= CONFIG =================
  const config = {
      name: 'webtoons',
      alias: ['wt'],
      category: 'anime',
      description: 'Webtoons WA + PDF + category filter',
      usage: '.webtoons talash <unwan> [original|canvas]',
      example: '.webtoons search my dear cold-blooded king original',
      isOwner: false,
      isGroup: false,
      isPrivate: false
  }
  
  // ================= HELPERS =================
  async function downloadImage(url, filepath) {
      const res = await axios({ url, responseType: 'stream', headers: { 'User-Agent': 'Mozilla/5.0' } })
      const writer = fs.createWriteStream(filepath)
      res.data.pipe(writer)
      await finished(writer)
  }
  
  // ================= Talash =================
  async function searchWebtoon(query, category='original') {
      const searchUrl = `https://www.webtoons.com/en/search?keyword=${encodeURIComponent(query)}`
      const { data } = await axios.get(searchUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      const $ = cheerio.load(data)
      const results = []
  
      $('ul#searchList > li').each((i, el) => {
          const type = $(el).find('.badge').text().toLowerCase() || 'original'
          if (category && type !== category.toLowerCase()) return // filter category
  
          const a = $(el).find('a')
          results.push({
              title: $(el).find('.subj').text().trim(),
              author: $(el).find('.author').text().trim(),
              link: a.attr('href'),
              thumbnail: $(el).find('img').attr('src'),
              category: type
          })
      })
      return results.slice(0, 5)
  }
  
  // ================= DETAIL =================
  async function detailWebtoon(url) {
      const { data } = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      const $ = cheerio.load(data)
  
      const title = $('h1').text().trim() || 'Unknown'
      const desc = $('.summary').text().trim() || '-'
      const episodes = []
  
      $('.episode_lst a').each((i, el) => {
          const link = $(el).attr('href')
          const epTitle = $(el).find('.subj').text().trim()
          episodes.push({ title: epTitle, link })
      })
  
      return { title, desc, episodes }
  }
  
  // ================= PDF =================
  async function downloadEpisodePDF(episodeUrl, filename) {
      if (!PDFDocument) throw 'pdfkit abhi nahi mein install!'
  
      if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true })
  
      const { data } = await axios.get(episodeUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      const $ = cheerio.load(data)
      const images = []
  
      $('.viewer_img img').each((i, el) => {
          const src = $(el).attr('data-url') || $(el).attr('src')
          if (src) images.push(src)
      })
  
      if (!images.length) throw 'Maujood nahi hai Image mein episode ye!'
  
      const files = []
      for (let i = 0; i < images.length; i++) {
          const file = path.join(TMP_DIR, `page-${Date.now()}-${i}.jpg`)
          await downloadImage(images[i], file)
          files.push(file)
      }
  
      const pdfPath = path.join(TMP_DIR, filename)
      const doc = new PDFDocument({ autoFirstPage: false })
      const stream = fs.createWriteStream(pdfPath)
      doc.pipe(stream)
  
      for (const img of files) {
          doc.addPage()
          doc.image(img, 0, 0, { fit: [595, 842] })
      }
  
      doc.end()
      await finished(stream)
      files.forEach(f => fs.unlinkSync(f))
      return pdfPath
  }
  
  // ================= HANDLER =================
  async function handler(m, { sock }) {
      const full = (m.text || '').trim()
      const args = full.split(' ').slice(1)
      const sub = (args[0] || '').toLowerCase()
  
      if (!sub) return m.reply(`🌸 *Webtoons Bot*
  
  ╭┈┈⬡「 📚 MENU 」
  ┃ 🔎 talash
  ┃ > .webtoons talash <unwan> [original|canvas]
  ┃
  ┃ 📖 detail
  ┃ > .webtoons detail <url>
  ┃
  ┃ 📥 download
  ┃ > .webtoons download <episode_url>
  ╰┈┈⬡`)
  
      // ===== Talash =====
      if (sub === 'search') {
          const q = args.slice(1, -1).join(' ')
          const category = args[args.length - 1] || 'original'
          if (!q) return m.reply('❌ *Ehh~* Misaal: .webtoons talash my dear cold-blooded king original~ 🥺')
  
          m.reply('🔍 Talash kiya ja raha hai...')
          try {
              const res = await searchWebtoon(q, category)
              if (!res.length) return m.reply('❌ *Ehh~* Nahi mila~ 🥺')
  
              let txt = `🌸 *Nateeja Talash*\n\n`
              res.forEach((v, i) => {
                  txt += `${i + 1}. ${v.title}\n`
                  txt += `Author: ${v.author}\n`
                  txt += `Category: ${v.category}\n`
                  txt += `Link: ${v.link}\n\n`
              })
              m.reply(txt)
          } catch (e) {
              console.error(e)
              m.reply('❌ *Gomen ne~* Error waqt talash~ 🥺')
          }
      }
  
      // ===== DETAIL =====
      else if (sub === 'detail') {
          const url = args[1]
          if (!url) return m.reply('❌ *Ehh~* Link daalein~ 🥺')
  
          m.reply('⏳ Fetch kar raha hai detail...')
          try {
              const data = await detailWebtoon(url)
              let txt = `🌸 *${data.title}*\n\n`
              txt += `📝 ${data.desc}\n\n`
              txt += `📚 Episodes:\n`
              data.episodes.slice(0, 20).forEach((ep, i) => {
                  txt += `${i + 1}. ${ep.title}\n`
                  txt += `${ep.link}\n\n`
              })
              txt += `\nUse karein:\n.webtoons download <episode_url>`
              m.reply(txt)
          } catch (e) {
              console.error(e)
              m.reply('❌ *Gomen ne~* Nakaam lein detail~ 🥺')
          }
      }
  
      // ===== DOWNLOAD =====
      else if (sub === 'download') {
          const episodeUrl = args[1]
          if (!episodeUrl) return m.reply('❌ *Ehh~* Daalein episode URL~ 🥺')
  
          m.reply('📥 Download ho raha hai PDF...')
          try {
              const filename = `webtoons-${Date.now()}.pdf`
              const pdfPath = await downloadEpisodePDF(episodeUrl, filename)
  
              await sock.sendMessage(m.chat, {
                  document: { url: pdfPath },
                  mimetype: 'application/pdf',
                  fileName: filename
              })
              fs.unlinkSync(pdfPath)
          } catch (e) {
              console.error(e)
              m.reply(`❌ Nakaam!\n${e}`)
          }
      }
  
      else {
          m.reply('❌ *Ehh~* Command nahi known~ 🥺')
      }
  }
  
  module.exports = { config, handler }
  return module.exports
})
