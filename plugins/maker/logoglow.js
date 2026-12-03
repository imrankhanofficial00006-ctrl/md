// cr: Abdul MD
// maker/logoglow — ek file: metadata + code feature (gabungan se engine7/plugins/maker/logoglow.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "logo-glow",
  "command": [
    "logo-glow",
    "logoglow",
    "neonlogo",
    "glowlogo"
  ],
  "category": "maker",
  "desc": "banayein logo ke sath Effect neon glow",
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
module.exports = __hm.plugin("maker/logoglow", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/logoglow.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const canvas = __hmDef(require("@napi-rs/canvas"));
  const { createCanvas, loadImage } = canvas;
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'logo-glow',
      alias: ['logoglow', 'neonlogo', 'glowlogo'],
      category: 'maker',
      description: 'Banayein logo ke sath Effect neon glow',
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          // Lein text se command
          let text = m.text.split(' ').slice(1).join(' ')
          
          // Check karein kya reply tasveer ya text normal
          const quoted = m.quoted || m
          let hasImage = false
          let imageBuffer = null
          
          if (quoted.message?.imageMessage) {
              hasImage = true
              imageBuffer = await quoted.download()
          }
          
          // Agar nahi maujood hai tasveer aur nahi maujood hai text
          if (!hasImage && !text) {
              return m.reply(`✨ *METHOD Istemal karein LOGO GLOW* ✨\n\n1. Ke sath text:\n\`.logo-glow Abdul MD\`\n\n2. Ke sath tasveer + text:\nReply tasveer phir type karein:\n\`.logo-glow Abdul MD\`\n\n3. Sirf tasveer:\nReply tasveer baghair text\n\n*Example Effect:*\n🔥 Neon glow\n💗 Pink neon\n💙 Blue neon`)
          }
          
          // Set default text agar nahi maujood hai
          if (!text) text = 'Abdul MD'
          
          // Settings
          const width = 800
          const height = 300
          const canvas = createCanvas(width, height)
          const ctx = canvas.getContext('2d')
          
          // GLOW COLORS
          const glowColors = {
              pink: '#ff2a6d',
              blue: '#00d4ff',
              purple: '#a855f7',
              green: '#10b981',
              yellow: '#fbbf24',
              red: '#ef4444',
              cyan: '#06b6d4'
          }
          
          // Chunein Color random ya ki bunyad par text
          let glowColor = glowColors.pink
          if (text.toLowerCase().includes('blue')) glowColor = glowColors.blue
          else if (text.toLowerCase().includes('purple')) glowColor = glowColors.purple
          else if (text.toLowerCase().includes('green')) glowColor = glowColors.green
          else if (text.toLowerCase().includes('yellow')) glowColor = glowColors.yellow
          else if (text.toLowerCase().includes('red')) glowColor = glowColors.red
          else if (text.toLowerCase().includes('cyan')) glowColor = glowColors.cyan
          
          // 1. BACKGROUND (gradient andhera)
          const gradient = ctx.createLinearGradient(0, 0, width, height)
          gradient.addColorStop(0, '#0a0a1a')
          gradient.addColorStop(0.5, '#1a1a2e')
          gradient.addColorStop(1, '#0a0a1a')
          ctx.fillStyle = gradient
          ctx.fillRect(0, 0, width, height)
          
          // 2. AGAR Maujood hai Tasveer, JADIKAN BACKGROUND
          if (hasImage && imageBuffer) {
              try {
                  const img = await loadImage(imageBuffer)
                  ctx.globalAlpha = 0.3
                  ctx.drawImage(img, 0, 0, width, height)
                  ctx.globalAlpha = 1
              } catch(e) {}
          }
          
          // 3. DECORATIVE DOTS (Effect Star neon)
          for (let i = 0; i < 150; i++) {
              ctx.fillStyle = glowColor + Math.floor(Math.random() * 50 + 30).toString(16)
              ctx.fillRect(Math.random() * width, Math.random() * height, 2, 2)
          }
          
          // 4. LINE NEON UPAR & NEECHE
          ctx.shadowBlur = 15
          ctx.shadowColor = glowColor
          ctx.strokeStyle = glowColor
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(50, 40)
          ctx.lineTo(width - 50, 40)
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(50, height - 40)
          ctx.lineTo(width - 50, height - 40)
          ctx.stroke()
          
          // 5. TEXT GLOW - LAYER 1 (blur mota)
          ctx.shadowBlur = 30
          ctx.shadowColor = glowColor
          ctx.font = `bold 72px "Segoe UI", "Arial Black", sans-serif`
          ctx.textAlign = 'center'
          ctx.fillStyle = glowColor
          ctx.fillText(text.toUpperCase(), width/2 + 2, height/2 + 2)
          
          // 6. TEXT GLOW - LAYER 2 (blur ho raha)
          ctx.shadowBlur = 15
          ctx.fillStyle = glowColor
          ctx.fillText(text.toUpperCase(), width/2 + 1, height/2 + 1)
          
          // 7. TEXT GLOW - LAYER 3 (core, White saaf)
          ctx.shadowBlur = 8
          ctx.fillStyle = '#ffffff'
          ctx.fillText(text.toUpperCase(), width/2, height/2)
          
          // 8. SUBTITLE / TAGLINE
          ctx.shadowBlur = 5
          ctx.font = '14px monospace'
          ctx.fillStyle = glowColor
          ctx.fillText('⚡ Abdul MD MAKER ⚡', width/2, height - 20)
          
          ctx.font = '10px monospace'
          ctx.fillStyle = '#888'
          ctx.fillText('glow effect • neon style', width/2, height - 8)
          
          // 9. RESET SHADOW
          ctx.shadowBlur = 0
          
          // 10. CORNER DECORATION
          const cornerSize = 20
          ctx.strokeStyle = glowColor
          ctx.lineWidth = 3
          // Top-left
          ctx.beginPath()
          ctx.moveTo(20, 40)
          ctx.lineTo(40, 40)
          ctx.lineTo(40, 20)
          ctx.stroke()
          // Top-right
          ctx.beginPath()
          ctx.moveTo(width - 20, 40)
          ctx.lineTo(width - 40, 40)
          ctx.lineTo(width - 40, 20)
          ctx.stroke()
          // Bottom-left
          ctx.beginPath()
          ctx.moveTo(20, height - 40)
          ctx.lineTo(40, height - 40)
          ctx.lineTo(40, height - 20)
          ctx.stroke()
          // Bottom-right
          ctx.beginPath()
          ctx.moveTo(width - 20, height - 40)
          ctx.lineTo(width - 40, height - 40)
          ctx.lineTo(width - 40, height - 20)
          ctx.stroke()
          
          // Bhejein nateeja
          const buffer = canvas.toBuffer('image/png')
          
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption: `✨ *NEON LOGO MAKER* ✨\n\n╭─❍「 DETAIL 」\n│ 📝 Text: ${text.toUpperCase()}\n│ 🎨 Color: ${Object.entries(glowColors).find(([k,v]) => v === glowColor)?.[0] || 'pink'}\n│ ⚡ Effect: Neon Glow\n╰─────────────❍\n\n💗 *Abdul MD*: Ye ke liye pyaara~`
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
