// cr: Abdul MD
// download/krakenfiles — ek file: metadata + code feature (gabungan se engine1/plugins/download/krakenfiles.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": [
    "krakenfiles",
    "kfiles",
    "kf"
  ],
  "command": [
    "krakenfiles,kfiles,kf",
    "kraken",
    "kfdl"
  ],
  "category": "downloader",
  "desc": "Download file se KrakenFiles",
  "usage": ".krakenfiles <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  },
  "override": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/krakenfiles", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/krakenfiles.js'
  const module = { exports: {} }; const exports = module.exports;
  const { f } = require("../../lib/ext/src/lib/undici.js")
  const cheerio = require('cheerio')
  const axios = require('axios')
  
  const pluginConfig = {
      name: ['krakenfiles', 'kfiles', 'kf'],
      alias: ['kraken', 'kfdl'],
      category: 'downloader',
      description: 'Download file se KrakenFiles',
      usage: '.krakenfiles <url>',
      example: '.krakenfiles https://krakenfiles.com/view/xxxx/file.html',
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
      const prefix = m.prefix
  
      if (!text) {
          m.react('❌')
          return m.reply(`📌 Misaal: *${prefix}krakenfiles https://krakenfiles.com/view/...*`)
      }
  
      m.react('⏱️')
  
      try {
          // ==================================
          // 📡 SCRAPING DATA
          // ==================================
          const pageRes = await axios.get(text, {
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
                  'Referer': 'https://krakenfiles.com',
                  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
              }
          })
  
          const $ = cheerio.load(pageRes.data)
  
          // EXTRACT INFO
          let filename = $('.coin-info .coin-name h5').text().trim() || 'file_unknown'
          let file_size = null
          let upload_date = null
          
          $('.nk-iv-wg4 .nk-iv-wg4-overview li').each((_, el) => {
              let key = $(el).find('.sub-text').text().trim().toLowerCase()
              let val = $(el).find('.lead-text').text().trim()
              if (key.includes('size')) file_size = val
              if (key.includes('date')) upload_date = val
          })
  
          let type = filename.includes('.') ? filename.split('.').pop() : 'unknown'
          let token = $('#dl-token').val()
          let hash = text.match(/krakenfiles\.com\/view\/([^/]+)/)?.[1]
  
          if (!hash) throw 'URL valid nahi hai Bos!'
  
          // GET LINK DOWNLOAD
          let download = null
          let videoSrc = $('video source').attr('src')
          let gallerySrc = $('.lightgallery a').attr('href')
  
          if (videoSrc) {
              download = videoSrc.startsWith('http') ? videoSrc : 'https:' + videoSrc
          } else if (gallerySrc) {
              download = gallerySrc.startsWith('http') ? gallerySrc : 'https:' + gallerySrc
          } else {
              let postRes = await axios.post(`https://krakenfiles.com/download/${hash}`,
                  new URLSearchParams({ token: token || '' }).toString(),
                  {
                      headers: {
                          'Content-Type': 'application/x-www-form-urlencoded',
                          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
                          'Referer': text,
                          'X-Requested-With': 'XMLHttpRequest'
                      }
                  }
              )
              download = postRes.data?.url || postRes.data?.download_url || null
          }
  
          if (!download) throw 'Failed lein link download!'
  
          // ==================================
          // 📥 Download ho raha hai FILE
          // ==================================
          const fileRes = await axios.get(download, {
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
                  'Referer': text,
                  'Accept': '*/*'
              },
              responseType: 'arraybuffer'
          })
  
          // ==================================
          // ✨ CAPTION STYLE Abdul MD
          // ==================================
          const caption = `
  🌸✨ *H O S H I N O  A I  D O W N L O A D E R* ✨🌸
  
  ╭┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈⬡
  ┃ 📂 *Naam File:* ${filename}
 ┃ 📦 *Size:* ${file_size || 'N/A'}
  ┃ 📅 *Upload:* ${upload_date || '-'}
 ┃ 📡 *Host:* KrakenFiles
 ╰┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈⬡
 
 💫 *Kamyabi se downloaded by Abdul MD*
 💖 Umeed hai harimu menyenangkan!
 `
  
          // ==================================
          // 📤 SEND FILE
          // ==================================
          await sock.sendMessage(m.chat, {
              document: Buffer.from(fileRes.data),
              fileName: filename,
              mimetype: type,
              caption: caption
          }, { quoted: m })
  
          m.react('✅')
  
      } catch (e) {
          console.error(e)
          m.react('❌')
          m.reply(`💥 *E R R O R*\n\n> ${e.message || e}`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
