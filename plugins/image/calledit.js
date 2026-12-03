// cr: Abdul MD
// canvas/calledit — ek file: metadata + code feature (gabungan se engine4/plugins/canvas/calledit.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "calledit",
  "command": [
    "calledit"
  ],
  "category": "image",
  "desc": "banayein edit Image call WhatsApp se Photo jo sent User",
  "usage": ".calledit <waktu>/<nama> + Photo",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/calledit", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/calledit.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const { readFile } = require("node:fs/promises");
  const { join } = require("node:path");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e4.js"));
  
  const pluginConfig = {
      name: 'calledit',
      alias: [],
      category: 'image',
      description: 'Bana raha edit tasveer call WhatsApp se Photo jo bheja gaya user',
      usage: '.calledit <waqt>/<naam> + Photo',
      example: '.calledit 0.09/Jack + Photo',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  const TEMPLATE = join(process.cwd(), 'assets', 'calledit-template.png')
  const W = 674
  const H = 1536
  const AVATAR_X = W / 2
  const AVATAR_Y = 655
  const AVATAR_RADIUS = 134
  
  let templateCache = null
  let templateImageCache = null
  
  async function getTemplate() {
      if (!templateCache) templateCache = await readFile(TEMPLATE)
      return templateCache
  }
  
  async function getTemplateImage() {
      if (!templateImageCache) {
          templateImageCache = await loadImage(await getTemplate())
      }
      return templateImageCache
  }
  
  function drawCircleImage(ctx, image, cx, cy, radius) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.clip()
  
      const iw = image.width || 1
      const ih = image.height || 1
      const scale = Math.max((radius * 2) / iw, (radius * 2) / ih)
      const dw = iw * scale
      const dh = ih * scale
      const dx = cx - dw / 2
      const dy = cy - dh / 2
      ctx.drawImage(image, dx, dy, dw, dh)
      ctx.restore()
  }
  
  function drawHeaderText(ctx, name, duration) {
      // The template contains the exact WhatsApp call layout; this writes only
      // the dynamic header values on top of the cleaned template.
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
  
      ctx.fillStyle = '#f1f3f4'
      ctx.font = 'bold 22px Arial, sans-serif'
      ctx.fillText(name, AVATAR_X, 111)
  
      ctx.fillStyle = '#aebac1'
      ctx.font = '18px Arial, sans-serif'
      ctx.fillText(String(duration), AVATAR_X, 140)
      ctx.restore()
  }
  
  async function generateLocalCallEdit(name, duration, avatarBuffer) {
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext('2d')
      const template = await getTemplateImage()
  
      // Use the user's exact reference screenshot as the visual template.
      ctx.drawImage(template, 0, 0, W, H)
  
      drawHeaderText(ctx, name, duration)
  
      // Place the user-supplied image directly inside the reference circle.
      // The original white ring remains untouched kyunke the photo is clipped
      // slightly inside it.
      if (avatarBuffer) {
          const avatar = await loadImage(avatarBuffer)
          drawCircleImage(ctx, avatar, AVATAR_X, AVATAR_Y, AVATAR_RADIUS)
      }
  
      return canvas.toBuffer('image/png')
  }
  
  async function handler(m, { sock }) {
      const text = String(m.text || '').trim()
  
      if (!text.includes('/')) {
          return m.reply(
              `⚠️ *METHOD Istemal karein*\n\n` +
              `Photo bhejein ke sath caption:\n` +
              `> \`${m.prefix}calledit <waqt>/<naam>\`\n\n` +
              `Misaal: \`${m.prefix}calledit 0.09/Jack\`\n\n` +
              `📷 Photo jo aap bhejein hoga seedha ditempel ke circle Profile.`
          )
      }
  
      const [rawWaktu, ...nameParts] = text.split('/')
      const waktu = rawWaktu.trim()
      const nama = nameParts.join('/').trim()
  
      if (!waktu) return m.reply('❌ Waqt nahi ijazat khali!')
      if (!nama) return m.reply('❌ Naam nahi ijazat khali!')
      if (nama.length > 60) return m.reply('❌ Naam bohot lamba hai. Max 60 Character.')
  
      const imageSource = m.isImage ? m : (m.quoted?.isImage ? m.quoted : null)
      if (!imageSource?.download) {
          return m.reply(
              `❌ Photo mandatory bheja gaya.\n\n` +
              `Photo bhejein + caption \`${m.prefix}calledit ${waktu}/${nama}\` ` +
              `ya reply Photo phir bhejein command wo.`
          )
      }
  
      await m.react('🕕')
  
      try {
          const imageBuffer = await imageSource.download()
          if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
              throw new Error('Download karne mein nakami hui tasveer')
          }
  
          const result = await generateLocalCallEdit(nama, waktu, imageBuffer)
          await sock.sendMedia(m.chat, result, null, m, { type: 'image' })
          await m.react('✅')
      } catch (error) {
          console.log('[calledit] Error:', error)
          await m.react('❌')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
