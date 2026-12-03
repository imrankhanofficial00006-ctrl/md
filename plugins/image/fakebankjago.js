// cr: Abdul MD
// canvas/fakebankjago — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/fakebankjago.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakebankjago",
  "command": [
    "fakebank",
    "fakebankjago"
  ],
  "category": "image",
  "desc": "banayein Image chat iPhone style",
  "usage": ".fakebankjago <text>",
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
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/fakebankjago", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakebankjago.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  async function ensureFile(url, file) {
    const dir = path.dirname(file)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    if (!fs.existsSync(file)) {
      const res = await fetch(url)
      const buf = Buffer.from(await res.arrayBuffer())
      fs.writeFileSync(file, buf)
    }
  }
  
  async function generateImage(saldo, greet) {
    const bgUrl = "https://raw.githubusercontent.com/uploader762/dat2/main/uploads/52e39f-1773064858080.jpg"
    const fontUrl = "https://raw.githubusercontent.com/uploader762/dat2/main/uploads/49bbd8-1773045557233.otf"
    const font2Url = "https://raw.githubusercontent.com/uploader762/dat1/main/uploads/203827-1773063086445.ttf"
  
    const tmpFontDir = path.join(__dirname, "..", "..", "..", "tmp", "fakebank_fonts")
    const font1 = path.join(tmpFontDir, "ceraroundpro-medium.otf")
    const font2 = path.join(tmpFontDir, "Roboto_Medium.ttf")
  
    await ensureFile(fontUrl, font1)
    await ensureFile(font2Url, font2)
  
    try { GlobalFonts.registerFromPath(font1, "CustomFont") } catch {}
    try { GlobalFonts.registerFromPath(font2, "GreetingFont") } catch {}
  
    const bgRes = await fetch(bgUrl)
    const bg = await loadImage(Buffer.from(await bgRes.arrayBuffer()))
  
    const canvas = createCanvas(bg.width, bg.height)
    const ctx = canvas.getContext("2d")
  
    ctx.drawImage(bg, 0, 0, bg.width, bg.height)
  
    const numberText = saldo
    const baseX = 2470
    const baseY = 894
  
    ctx.font = "125px CustomFont"
    ctx.fillStyle = "black"
  
    const numberWidth = ctx.measureText(numberText).width
    const numberX = baseX - numberWidth
  
    ctx.fillText(numberText, numberX, baseY)
  
    const rpText = "Rp"
    const rpWidth = ctx.measureText(rpText).width
    const rpX = numberX - rpWidth - 4
  
    ctx.fillText(rpText, rpX, baseY)
  
    ctx.font = "93px GreetingFont"
    ctx.fillStyle = "gray"
  
    ctx.fillText(greet, 98, 86)
  
    return await canvas.encode("png")
  }
  const pluginConfig = {
      name: 'fakebankjago',
      alias: ['fakebankjago'],
      category: 'image',
      description: 'Bana raha tasveer chat iPhone style',
      usage: '.fakebankjago <text>',
      example: '.fakebankjago Hai khoobsurat',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const [nama,nominal] = m.text?.split(',')
      if (!nama || !nominal) {
          return m.reply(`*FAKE BANK*\n\n> Text likhein ke liye chat\n\n\`Misaal: ${m.prefix}fakebank Abdul MD,10000\``)
      }
      if(isNaN(nominal)) return m.reply(`*Meherbani kar ke Daalein Number*`)
      m.react('🕕')
      
      try {
          const saldo = Number(nominal.replace(/[^0-9]/g, '')).toLocaleString('id-ID')
          const hour = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false })
          const h = Number(hour)
          let waktu = 'Night'
          if (h >= 4 && h < 11) waktu = 'Morning'
          else if (h >= 11 && h < 15) waktu = 'Afternoon'
          else if (h >= 15 && h < 18) waktu = 'Evening'
          const fake = await generateImage(saldo, `Mubarak ${waktu}, ${nama}`)
          await sock.sendMedia(m.chat, fake, null, m, {
              type: 'image',
          })
          m.react('✅')
          
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
