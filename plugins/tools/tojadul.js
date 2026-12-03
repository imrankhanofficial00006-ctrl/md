// cr: Abdul MD
// tools/tojadul — ek file: metadata + code feature (gabungan se engine1/plugins/tools/tojadul.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "tojadul",
  "command": [
    "tojadul",
    "jadul",
    "burikjadul",
    "oldvhs"
  ],
  "category": "tools",
  "desc": "change karein Photo toh burik/broken ala rekaman jadul (downscale-upscale + blur halka)",
  "usage": ".tojadul (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 6,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tojadul", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tojadul.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
 ✧ Name : tojadul
 ✧ Category: tools
 ✧ Note : Effect burik/rekaman jadul — downscale-upscale nearest-neighbor
 ✧ (taake broken/blocky) + blur halka jo mein-blend patla is ke upar.
 ✧ Pure canvas, nahi use karein AI, toh jaldi & nahi gantung ke API external.
 **/
  
  const { createCanvas, loadImage } = require('@napi-rs/canvas')
  
  const pluginConfig = {
      name: 'tojadul',
      alias: ['jadul', 'burikjadul', 'oldvhs', 'vintage'],
      category: 'tools',
      description: 'Tabdeel karein Photo toh burik/broken ala rekaman jadul (downscale-upscale + blur halka)',
      usage: '.tojadul (reply tasveer)',
      example: '.tojadul',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 6,
      energi: 1,
      isEnabled: true
  }
  
  // Side Shortest target banayein pass downscale.
  // Makin chota angkanya, makin burik/broken hasilnya.
  const TARGET_RES = 180
  
  // Power blur (px) jo mein-blend upar nateeja burik.
  const BLUR_PX = 10
  
  // Seberapa dominan blur wo mein-blend ke nateeja end (0-1).
  const BLUR_ALPHA = 0.75
  
  // Quality JPEG output — makin neecha, makin nambah artifact blocky- bhi.
  const JPEG_QUALITY = 60
  
  async function applyJadulEffect(buffer) {
      const img = await loadImage(buffer)
  
      const scale = TARGET_RES / Math.min(img.width, img.height)
      const smallW = Math.round(img.width * scale)
      const smallH = Math.round(img.height * scale)
  
      // Pass 1: downscale ke resolusi chota istemal karein smoothing normal
      const smallCanvas = createCanvas(smallW, smallH)
      const smallCtx = smallCanvas.getContext('2d')
      smallCtx.imageSmoothingEnabled = true
      smallCtx.drawImage(img, 0, 0, smallW, smallH)
  
      // Pass 2: scale back ke Size asli Baghair smoothing -> blocky/broken
      const outCanvas = createCanvas(img.width, img.height)
      const outCtx = outCanvas.getContext('2d')
      outCtx.imageSmoothingEnabled = false
      outCtx.drawImage(smallCanvas, 0, 0, img.width, img.height)
  
      // Pass 3: blur halka, mein-blend taake kekuatannya sakta hai dikalibrasi
      const blurCanvas = createCanvas(img.width, img.height)
      const blurCtx = blurCanvas.getContext('2d')
      try {
          blurCtx.filter = `blur(${BLUR_PX}px)`
      } catch (e) {
          // skip agar ctx.filter nahi supported mein build @napi-rs/canvas ye
      }
      blurCtx.drawImage(outCanvas, 0, 0)
  
      outCtx.globalAlpha = BLUR_ALPHA
      outCtx.drawImage(blurCanvas, 0, 0)
      outCtx.globalAlpha = 1
  
      return outCanvas.encode('jpeg', JPEG_QUALITY)
  }
  
  async function handler(m, { sock }) {
      const quoted = m.quoted
      const isImage = m.isImage || (quoted && (quoted.isImage || quoted.type === 'imageMessage'))
  
      if (!isImage) {
          return m.reply(
              `📦 *ᴛᴏᴊᴀᴅᴜʟ* 🎤\n\n` +
              `> Ai chahte hain help karein, lekin bhejein ya reply fotonya pehle ya~ 💖\n\n` +
              `> ${m.prefix}tojadul (reply tasveer)`
          )
      }
  
      await m.react('🕕')
  
      try {
          const buffer = (quoted && quoted.isMedia) ? await quoted.download() : await m.download()
  
          if (!buffer) {
              await m.react('❌')
              return m.reply(`❌ *Ara ara~*\n\n> Ai nakaam download gambarnya ye... koshish karein dobara ya~ 🥺`)
          }
  
          const resultBuffer = await applyJadulEffect(buffer)
  
          await m.react('✅')
          return sock.sendMessage(m.chat, {
              image: resultBuffer,
              caption: '『』✦ Ye hasilnya, burik-burik jadul gitu~ 「推しの子」💖⭐'
          }, { quoted: m })
      } catch (error) {
          console.error('[tojadul] Error:', error)
          await m.react('❌')
          return m.reply(
              `❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n` +
              `> ${error.message}\n\n` +
              `> Koshish karein dobara ya, Ai wada next take bakal zyada accha~`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
