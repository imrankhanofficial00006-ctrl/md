// cr: Abdul MD
// tools/tools-toimg — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-toimg.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sticker2img",
    "stikertoimg"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sticker2img (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-toimg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-toimg.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmUrl = require('url').pathToFileURL(__filename).href;
  const __hmExports = {};
  const { writeFileSync, unlinkSync, existsSync, mkdirSync } = require("fs");
  const { join, dirname } = require("path");
  const { fileURLToPath } = require("url");
  const sharp = __hmDef(require("sharp")); // ke liye Convert WebP → PNG/JPG
  
  
  
  
  let handler = async (m, { conn, usedPrefix, command }) => {
      try {
          // make sure karein maujood hai sticker
          let q = m.quoted ? m.quoted : m
          let mime = (q.msg || q).mimetype || ''
  
          if (!/webp/.test(mime)) {
              return m.reply(
  `✨ *TOIMAGE ENGINE*
 Reply sticker ke liye dikonversi ban gaya tasveer
 
 Misaal:
 ${usedPrefix + command}`
              )
          }
  
          // make sure karein folder tmp maujood hai
          const tmpDir = join(__dirname, '../../tmp')
          if (!existsSync(tmpDir)) mkdirSync(tmpDir)
  
          const inputPath = join(tmpDir, `${Date.now()}_sticker.webp`)
          const outputPath = join(tmpDir, `${Date.now()}_toimg.png`)
  
          const buffer = await q.download()
          writeFileSync(inputPath, buffer)
  
          // Convert WebP → PNG
          await sharp(inputPath)
              .png()
              .toFile(outputPath)
  
          const imgBuffer = Buffer.from(await sharp(outputPath).toBuffer())
  
          await conn.sendMessage(m.chat, {
              image: imgBuffer,
              caption: '✨ Sticker kamyab dikonversi ban gaya tasveer'
          }, { quoted: m })
  
          unlinkSync(inputPath)
          unlinkSync(outputPath)
  
      } catch (err) {
          console.error(err)
          return m.reply('❌ Nakaam change sticker ban gaya tasveer.')
      }
  }
  
  handler.help = ['toimg <reply sticker>']
  handler.tags = ['tools']
  handler.command = /^(toimg|sticker2img|stikertoimg)$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
