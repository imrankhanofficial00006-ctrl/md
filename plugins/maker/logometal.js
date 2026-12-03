// cr: Abdul MD
// maker/logometal — ek file: metadata + code feature (gabungan se engine7/plugins/maker/logometal.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "logo-metal",
  "command": [
    "logo-metal",
    "logometal",
    "metallogo",
    "steellogo",
    "metaltext"
  ],
  "category": "maker",
  "desc": "banayein logo ke sath Effect Metal/steel",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/logometal", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/logometal.js'
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const pluginConfig = {
      name: 'logo-metal',
      alias: ['logometal', 'metallogo', 'steellogo', 'metaltext'],
      category: 'maker',
      description: 'Banayein logo ke sath Effect Metal/steel',
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          // Lein text se command
          let text = m.text.split(' ').slice(1).join(' ')
          
          // Check karein kya reply tasveer
          const quoted = m.quoted || m
          let hasImage = false
          let imageBuffer = null
          
          if (quoted.message?.imageMessage) {
              hasImage = true
              imageBuffer = await quoted.download()
          }
          
          // Agar nahi maujood hai tasveer aur nahi maujood hai text
          if (!hasImage && !text) {
              return m.reply(`🔩 *METHOD Istemal karein LOGO METAL* 🔩\n\n1. Ke sath text:\n\`.logo-metal Abdul MD\`\n\n2. Ke sath tasveer + text:\nReply tasveer phir type karein:\n\`.logo-metal Abdul MD\`\n\n3. Sirf tasveer:\nReply tasveer baghair text\n\n*Effect:*\n🔩 Brushed metal\n⚙️ Steel texture\n✨ Chrome highlight`)
          }
          
          // Set default text
          if (!text) text = 'Abdul MD'
          
          // Settings
          const width = 800
          const height = 350
          const canvas = createCanvas(width, height)
          const ctx = canvas.getContext('2d')
          
          // 1. BACKGROUND (dark industrial)
          const bgGrad = ctx.createLinearGradient(0, 0, width, height)
          bgGrad.addColorStop(0, '#1a1a1a')
          bgGrad.addColorStop(0.3, '#2d2d2d')
          bgGrad.addColorStop(0.7, '#1a1a1a')
          bgGrad.addColorStop(1, '#0d0d0d')
          ctx.fillStyle = bgGrad
          ctx.fillRect(0, 0, width, height)
          
          // 2. BACKGROUND TEXTURE (brushed metal effect)
          for (let i = 0; i < height; i += 4) {
              ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.05})`
              ctx.fillRect(0, i, width, 2)
          }
          
          // 3. AGAR Maujood hai Tasveer, JADIKAN BACKGROUND
          if (hasImage && imageBuffer) {
              try {
                  const img = await loadImage(imageBuffer)
                  ctx.globalAlpha = 0.2
                  ctx.drawImage(img, 0, 0, width, height)
                  ctx.globalAlpha = 1
              } catch(e) {}
          }
          
          // 4. BORDER INDUSTRIAL
          ctx.strokeStyle = '#555555'
          ctx.lineWidth = 2
          ctx.strokeRect(20, 20, width - 40, height - 40)
          ctx.strokeStyle = '#333333'
          ctx.lineWidth = 1
          ctx.strokeRect(22, 22, width - 44, height - 44)
          
          // 5. RIVET / BULBUL (dekorasi industrial)
          const rivetPositions = [
              [30, 30], [width - 30, 30], [30, height - 30], [width - 30, height - 30],
              [width/2, 30], [width/2, height - 30], [30, height/2], [width - 30, height/2]
          ]
          rivetPositions.forEach(([x, y]) => {
              ctx.beginPath()
              ctx.arc(x, y, 5, 0, Math.PI * 2)
              ctx.fillStyle = '#666666'
              ctx.fill()
              ctx.beginPath()
              ctx.arc(x, y, 3, 0, Math.PI * 2)
              ctx.fillStyle = '#999999'
              ctx.fill()
              ctx.beginPath()
              ctx.arc(x, y, 1.5, 0, Math.PI * 2)
              ctx.fillStyle = '#cccccc'
              ctx.fill()
          })
          
          // 6. EFFECT METAL EXTRUDE (layer andhera ke roshan)
          const centerX = width / 2
          const centerY = height / 2
          const fontSize = 64
          ctx.font = `bold ${fontSize}px "Segoe UI", "Arial Black", sans-serif`
          ctx.textAlign = 'center'
          
          const textUpper = text.toUpperCase()
          const textWidth = ctx.measureText(textUpper).width
          
          // Layer shadow (Effect mota metal)
          for (let i = 6; i > 0; i--) {
              const offset = i
              const grad = ctx.createLinearGradient(
                  centerX - textWidth/2, centerY - fontSize/2,
                  centerX + textWidth/2, centerY + fontSize/2
              )
              grad.addColorStop(0, `rgba(0,0,0,${0.3 - i * 0.03})`)
              grad.addColorStop(1, `rgba(50,50,50,${0.2 - i * 0.02})`)
              ctx.fillStyle = grad
              ctx.fillText(textUpper, centerX + offset, centerY + offset + 8)
          }
          
          // 7. LAYER METAL Bunyadi (gradasi Gray-Gray metal)
          const metalGrad = ctx.createLinearGradient(
              centerX - textWidth/2 - 20, centerY - fontSize/2 - 10,
              centerX + textWidth/2 + 20, centerY + fontSize/2 + 10
          )
          metalGrad.addColorStop(0, '#e0e0e0')  // highlight
          metalGrad.addColorStop(0.2, '#c0c0c0') // silver
          metalGrad.addColorStop(0.4, '#a0a0a0') // gray
          metalGrad.addColorStop(0.6, '#808080') // dark gray
          metalGrad.addColorStop(0.8, '#999999') // mid
          metalGrad.addColorStop(1, '#707070')   // shadow
          
          ctx.fillStyle = metalGrad
          ctx.fillText(textUpper, centerX, centerY + 8)
          
          // 8. BRUSHED METAL TEXTURE (Line-Line smooth mein text)
          ctx.save()
          ctx.globalCompositeOperation = 'source-atop'
          for (let i = 0; i < 30; i++) {
              const y = centerY - fontSize/2 + (i * (fontSize / 30))
              ctx.beginPath()
              ctx.moveTo(centerX - textWidth/2 - 10, y)
              ctx.lineTo(centerX + textWidth/2 + 10, y)
              ctx.strokeStyle = `rgba(255,255,255,${Math.random() * 0.15})`
              ctx.lineWidth = 1
              ctx.stroke()
          }
          ctx.restore()
          
          // 9. HIGHLIGHT (Effect Light metal)
          ctx.shadowBlur = 0
          ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
          ctx.fillText(textUpper, centerX - 1, centerY + 7)
          
          // 10. STROKE ANDHERA (taake tegas)
          ctx.strokeStyle = '#333333'
          ctx.lineWidth = 2
          ctx.strokeText(textUpper, centerX, centerY + 8)
          
          // 11. STROKE ROSHAN (edge highlight)
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
          ctx.lineWidth = 1
          ctx.strokeText(textUpper, centerX - 0.5, centerY + 7.5)
          
          // 12. SCREW TEXTURE (mein Angle-Angle text)
          const screwPos = [
              { x: centerX - textWidth/2 - 15, y: centerY - fontSize/2 - 5 },
              { x: centerX + textWidth/2 + 15, y: centerY - fontSize/2 - 5 },
              { x: centerX - textWidth/2 - 15, y: centerY + fontSize/2 + 5 },
              { x: centerX + textWidth/2 + 15, y: centerY + fontSize/2 + 5 }
          ]
          
          screwPos.forEach(pos => {
              ctx.beginPath()
              ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2)
              ctx.fillStyle = '#555555'
              ctx.fill()
              ctx.beginPath()
              ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2)
              ctx.fillStyle = '#888888'
              ctx.fill()
              ctx.beginPath()
              ctx.moveTo(pos.x - 3, pos.y)
              ctx.lineTo(pos.x + 3, pos.y)
              ctx.moveTo(pos.x, pos.y - 3)
              ctx.lineTo(pos.x, pos.y + 3)
              ctx.strokeStyle = '#333333'
              ctx.lineWidth = 1.5
              ctx.stroke()
          })
          
          // 13. TAGLINE
          ctx.font = '11px monospace'
          ctx.fillStyle = '#888888'
          ctx.fillText('⚙️ BRUSHED METAL EFFECT ⚙️', centerX, height - 35)
          
          ctx.font = '9px monospace'
          ctx.fillStyle = '#666666'
          ctx.fillText('Abdul MD maker • steel logo generator', centerX, height - 20)
          
          // 14. WATERMARK INDUSTRIAL
          ctx.font = '8px monospace'
          ctx.fillStyle = '#444444'
          ctx.fillText('METAL SERIES • v1.0', width - 120, height - 12)
          
          // Bhejein nateeja
          const buffer = canvas.toBuffer('image/png')
          
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption: `🔩 *METAL LOGO MAKER* 🔩\n\n╭─❍「 DETAIL 」\n│ 📝 Text: ${textUpper}\n│ 🎨 Effect: Brushed Metal / Steel\n│ ⚙️ Texture: Industrial Style\n│ 🔧 Layer: 6 depth layers\n╰─────────────❍\n\n💗 *Abdul MD*: Logo metal ke liye pyaara jo strong~`
          }, { quoted: m })
          
      } catch (error) {
          console.error(error)
          await m.reply(`💔 *Error pyaara!*\n\n${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
