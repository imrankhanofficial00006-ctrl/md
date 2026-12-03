// cr: Abdul MD
// downloader/ig2 — ek file: metadata + code feature (gabungan se engine2/plugins/downloader/ig2.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ig2"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ig2 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloader").split('\\').join('/')
module.exports = __hm.plugin("downloader/ig2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ig2.js'
  const __hmExports = {};
  // Instagram Downloader + Caption
  // ESM Plugin
  // Command: .ig
  
  const API_URL = 'https://all-media-downloader-api.onrender.com'
  const API_KEY = 'm41nul'
  
  let handler = async (m, { conn, args }) => {
      const url = args[0]
  
      if (!url) {
          return m.reply(
              '📥 *INSTAGRAM DOWNLOADER*\n\n' +
              'Contoh:\n' +
              '.ig https://www.instagram.com/reel/xxxxx/'
          )
      }
  
      if (!/^https?:\/\/(www\.)?instagram\.com\//i.test(url)) {
          return m.reply('❌ Link Instagram ghalat hai.')
      }
  
      await m.reply('⏳ Ho raha download kar raha media Instagram...')
  
      try {
          const response = await fetch(
              `${API_URL}/api/instagram?url=${encodeURIComponent(url)}`,
              {
                  headers: {
                      'x-api-key': API_KEY,
                      'Accept': 'application/json'
                  }
              }
          )
  
          if (!response.ok) {
              throw new Error(`API HTTP ${response.status}`)
          }
  
          const data = await response.json()
  
          if (!data.success) {
              throw new Error(data.message || 'Media Instagram nahi mila.')
          }
  
          // Lein caption se kuch possibility field API
          const caption =
              data.caption ||
              data.description ||
              data.text ||
              data.data?.caption ||
              data.data?.description ||
              ''
  
          // Sakta hai video ya Photo
          const mediaUrl =
              data.video_url ||
              data.image_url ||
              data.url ||
              data.data?.video_url ||
              data.data?.image_url
  
          if (!mediaUrl) {
              throw new Error('URL media nahi mila se API.')
          }
  
          const mediaResponse = await fetch(mediaUrl, {
              headers: {
                  'User-Agent': 'Mozilla/5.0'
              }
          })
  
          if (!mediaResponse.ok) {
              throw new Error('Nakaam fetch kar raha hai file Instagram.')
          }
  
          const buffer = Buffer.from(
              await mediaResponse.arrayBuffer()
          )
  
          if (!buffer.length) {
              throw new Error('File media khali.')
          }
  
          // Tentukan Type file
          const contentType =
              mediaResponse.headers.get('content-type') || ''
  
          const isImage =
              contentType.startsWith('image/') ||
              /\.(jpg|jpeg|png|webp)(\?|$)/i.test(mediaUrl)
  
          const finalCaption =
              caption.trim() ||
              '📥 Instagram Downloader'
  
          if (isImage) {
              // Bhejein Photo + caption asli
              await conn.sendMessage(
                  m.chat,
                  {
                      image: buffer,
                      mimetype: contentType || 'image/jpeg',
                      caption: finalCaption
                  },
                  { quoted: m }
              )
          } else {
              // Bhejein video + caption asli
              await conn.sendMessage(
                  m.chat,
                  {
                      video: buffer,
                      mimetype: contentType || 'video/mp4',
                      caption: finalCaption
                  },
                  { quoted: m }
              )
          }
  
      } catch (error) {
          console.error('IG Downloader Error:', error)
  
          await m.reply(
              `❌ *Download karne mein nakami hui Instagram*\n\n` +
              `Penyebab: ${error.message}`
          )
      }
  }
  
  handler.help = ['ig2']
  handler.tags = ['downloader']
  handler.command = /^ig2$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
