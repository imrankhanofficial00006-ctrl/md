// cr: Abdul MD
// economy/leaderboardorkay — ek file: metadata + code feature (gabungan se engine7/plugins/economy/leaderboardorkay.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "leaderboard-orang-kaya",
  "command": [
    "leaderboard-orang-kaya",
    "topkaya",
    "orangkaya",
    "lbkaya",
    "toprich",
    "leaderboardkaya"
  ],
  "category": "rpg",
  "desc": "Ranking log sab se Rich ala Abdul MD ke sath dashboard awesome 💰🔥",
  "usage": ".topkaya",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/economy").split('\\').join('/')
module.exports = __hm.plugin("economy/leaderboardorkay", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/leaderboardorkay.js'
  const __hmExports = {};
  const { createCanvas } = require("@napi-rs/canvas");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'leaderboard-orang-kaya',
      alias: ['topkaya', 'orangkaya', 'lbkaya', 'toprich', 'leaderboardkaya'],
      category: 'rpg',
      description: 'Ranking shakhs sab se Rich ala Abdul MD ke sath dashboard awesome 💰🔥',
      usage: '.topkaya',
      example: '.topkaya',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  // 🎨 THEME (milta julta kayak ping)
  const THEME = {
      bg: '#0a050f',
      bgCard: '#1a0b1a',
      primary: '#ff2a6d',
      secondary: '#ff0066',
      success: '#ff3b6f',
      warning: '#ff6b9d',
      danger: '#ff1a4f',
      gold: '#ffd700',
      silver: '#c0c0c0',
      bronze: '#cd7f32',
      pink: '#ff1479',
      orange: '#ff4d6d',
      textPrimary: '#ffffff',
      textSecondary: '#ff99bb',
      border: '#ff2a6d',
      glow: '#ff2a6d'
  }
  
  // 🎨 FUNCTION Madad (milta julta kayak ping)
  function formatRupiah(angka) {
      return new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
      }).format(angka).replace('IDR', 'Rp')
  }
  
  function truncateName(name, maxLen = 20) {
      if (!name) return 'Unknown'
      return name.length > maxLen ? name.substring(0, maxLen - 2) + '..' : name
  }
  
  // 🎨 DRAW GLOW CIRCLE PROGRESS (pas bohot banayein Percentage)
  function drawGlowCircle(ctx, x, y, radius, percent, color, label) {
      ctx.save()
      
      // Background glow
      ctx.beginPath()
      ctx.arc(x, y, radius + 8, 0, Math.PI * 2)
      ctx.fillStyle = `${color}15`
      ctx.fill()
      
      // Border external
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.strokeStyle = THEME.border
      ctx.lineWidth = 6
      ctx.stroke()
      
      // Progress arc
      const startAngle = -Math.PI / 2
      const endAngle = startAngle + (Math.PI * 2 * (percent / 100))
      
      ctx.beginPath()
      ctx.arc(x, y, radius, startAngle, endAngle)
      ctx.strokeStyle = color
      ctx.lineWidth = 6
      ctx.lineCap = 'round'
      ctx.shadowColor = color
      ctx.shadowBlur = 15
      ctx.stroke()
      
      ctx.shadowBlur = 0
      
      // Label percent beech mein
      ctx.fillStyle = THEME.textPrimary
      ctx.font = 'bold 14px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(`${Math.round(percent)}%`, x, y)
      
      // Label chota
      ctx.fillStyle = THEME.textSecondary
      ctx.font = '9px Arial'
      ctx.fillText(label, x, y + radius + 18)
      
      ctx.restore()
  }
  
  // 🎨 DRAW NEON CARD (milta julta ping)
  function drawNeonCard(ctx, x, y, w, h, color) {
      ctx.save()
      
      const gradient = ctx.createLinearGradient(x, y, x + w, y + h)
      gradient.addColorStop(0, `${color}20`)
      gradient.addColorStop(1, `${color}05`)
      
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, 12)
      ctx.fillStyle = gradient
      ctx.fill()
      
      ctx.strokeStyle = `${color}60`
      ctx.lineWidth = 1
      ctx.stroke()
      
      // Neon accent mein corner
      ctx.beginPath()
      ctx.moveTo(x, y + 3)
      ctx.lineTo(x, y + 12)
      ctx.quadraticCurveTo(x, y, x + 12, y)
      ctx.lineTo(x + 30, y)
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.shadowColor = color
      ctx.shadowBlur = 10
      ctx.stroke()
      
      ctx.restore()
  }
  
  // 🎨 DRAW STAT ROW
  function drawStatRow(ctx, x, y, label, value, color, maxWidth = 280) {
      ctx.save()
      ctx.fillStyle = THEME.textSecondary
      ctx.font = '11px Arial'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, x, y)
      
      ctx.fillStyle = color || THEME.textPrimary
      ctx.font = 'bold 11px Arial'
      ctx.textAlign = 'right'
      
      let displayVal = String(value)
      if (ctx.measureText(displayVal).width > maxWidth * 0.5) {
          displayVal = displayVal.substring(0, 18) + '...'
      }
      ctx.fillText(displayVal, x + maxWidth, y)
      ctx.restore()
  }
  
  // 🎨 DRAW MINI BAR
  function drawMiniBar(ctx, x, y, w, h, percent, color) {
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, h / 2)
      ctx.fillStyle = THEME.border
      ctx.fill()
      
      if (percent > 0) {
          const fillW = Math.max(h, w * (percent / 100))
          ctx.save()
          ctx.beginPath()
          ctx.roundRect(x, y, fillW, h, h / 2)
          ctx.fillStyle = color
          ctx.shadowColor = color
          ctx.shadowBlur = 8
          ctx.fill()
          ctx.restore()
      }
  }
  
  // 🎨 DRAW MEDAL ICON
  function getMedalIcon(rank) {
      if (rank === 0) return '👑'
      if (rank === 1) return '🥈'
      if (rank === 2) return '🥉'
      return '💎'
  }
  
  function getMedalColor(rank) {
      if (rank === 0) return THEME.gold
      if (rank === 1) return THEME.silver
      if (rank === 2) return THEME.bronze
      return THEME.pink
  }
  
  // 🎨 MAIN DRAW FUNCTION
  async function drawLeaderboard(users, totalKoin, type = 'Rich') {
      const W = 950
      const H = 650
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext('2d')
      
      // Background gradient (milta julta ping)
      const bgGrad = ctx.createLinearGradient(0, 0, W, H)
      bgGrad.addColorStop(0, '#0a050f')
      bgGrad.addColorStop(0.5, '#120a18')
      bgGrad.addColorStop(1, '#0a050f')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, W, H)
      
      // Grid lines (milta julta ping)
      ctx.globalAlpha = 0.05
      for (let i = 0; i < W; i += 50) {
          ctx.strokeStyle = THEME.primary
          ctx.beginPath()
          ctx.moveTo(i, 0)
          ctx.lineTo(i, H)
          ctx.stroke()
      }
      for (let i = 0; i < H; i += 50) {
          ctx.beginPath()
          ctx.moveTo(0, i)
          ctx.lineTo(W, i)
          ctx.stroke()
      }
      ctx.globalAlpha = 1
      
      // Glow effect corner
      const glowGrad = ctx.createRadialGradient(W * 0.8, H * 0.2, 0, W * 0.8, H * 0.2, 400)
      glowGrad.addColorStop(0, `${THEME.secondary}15`)
      glowGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = glowGrad
      ctx.fillRect(0, 0, W, H)
      
      // Header title ke sath icon
      ctx.save()
      ctx.fillStyle = THEME.primary
      ctx.font = 'bold 32px Arial'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = THEME.primary
      ctx.shadowBlur = 30
      ctx.fillText('💰', 35, 50)
      ctx.shadowBlur = 0
      ctx.restore()
      
      ctx.fillStyle = THEME.textPrimary
      ctx.font = 'bold 28px Arial'
      ctx.fillText('LEADERBOARD', 85, 50)
      
      ctx.fillStyle = THEME.textSecondary
      ctx.font = '12px Arial'
      ctx.fillText(`${type === 'kaya' ? '💎 Sultan Terkaya' : '🪙 Poor Top'} • Abdul MD Edition`, 85, 78)
      
      // Badge total Participant
      ctx.save()
      ctx.fillStyle = `${THEME.primary}30`
      ctx.beginPath()
      ctx.roundRect(W - 180, 28, 150, 40, 12)
      ctx.fill()
      ctx.strokeStyle = THEME.primary
      ctx.lineWidth = 1
      ctx.stroke()
      
      ctx.fillStyle = THEME.primary
      ctx.font = 'bold 20px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = THEME.primary
      ctx.shadowBlur = 10
      ctx.fillText(`${users.length}`, W - 105, 48)
      ctx.shadowBlur = 0
      ctx.font = '9px Arial'
      ctx.fillStyle = THEME.textSecondary
      ctx.fillText('Total Participant', W - 105, 62)
      ctx.restore()
      
      // Line pemisah
      const grad = ctx.createLinearGradient(30, 95, W - 30, 95)
      grad.addColorStop(0, THEME.primary)
      grad.addColorStop(0.5, THEME.secondary)
      grad.addColorStop(1, THEME.pink)
      ctx.strokeStyle = grad
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(30, 95)
      ctx.lineTo(W - 30, 95)
      ctx.stroke()
      
      // Header Column
      ctx.fillStyle = THEME.textSecondary
      ctx.font = 'bold 11px Arial'
      ctx.textAlign = 'left'
      ctx.fillText('#', 55, 125)
      ctx.fillText('NAME', 100, 125)
      ctx.fillText('WEALTH', 420, 125)
      ctx.fillText('PERCENT', 620, 125)
      ctx.fillText('STATUS', 780, 125)
      
      let y = 155
      const rowHeight = 50
      
      users.slice(0, 10).forEach((u, i) => {
          const percent = totalKoin > 0 ? (u.koin / totalKoin) * 100 : 0
          const medalColor = getMedalColor(i)
          const medalIcon = getMedalIcon(i)
          
          // Card per row (milta julta ping card)
          ctx.save()
          const gradient = ctx.createLinearGradient(40, y - 20, W - 40, y + rowHeight - 20)
          gradient.addColorStop(0, `${THEME.primary}10`)
          gradient.addColorStop(1, `${THEME.secondary}05`)
          
          ctx.beginPath()
          ctx.roundRect(40, y - 20, W - 80, rowHeight, 10)
          ctx.fillStyle = gradient
          ctx.fill()
          ctx.strokeStyle = `${medalColor}40`
          ctx.lineWidth = 1
          ctx.stroke()
          
          // Rank ke sath medal
          ctx.fillStyle = medalColor
          ctx.font = 'bold 18px Arial'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.shadowColor = medalColor
          ctx.shadowBlur = i < 3 ? 10 : 0
          ctx.fillText(medalIcon, 75, y)
          ctx.shadowBlur = 0
          
          ctx.fillStyle = THEME.textPrimary
          ctx.font = 'bold 14px Arial'
          ctx.fillText(`#${i + 1}`, 75, y + 18)
          
          // Name
          ctx.font = i < 3 ? 'bold 14px Arial' : '13px Arial'
          ctx.textAlign = 'left'
          ctx.fillStyle = THEME.textPrimary
          ctx.fillText(truncateName(u.name, 18), 105, y)
          
          // Subtitle (JID)
          ctx.fillStyle = THEME.textSecondary
          ctx.font = '9px Arial'
          ctx.fillText(u.shortJid || u.jid.split('@')[0].substring(0, 12), 105, y + 18)
          
          // Wealth
          ctx.fillStyle = THEME.gold
          ctx.font = 'bold 13px Arial'
          ctx.textAlign = 'left'
          ctx.fillText(formatRupiah(u.koin), 420, y)
          
          // Wealth compare bar chota
          const barW = 120
          drawMiniBar(ctx, 420, y + 15, barW, 5, Math.min(100, percent), THEME.gold)
          
          // Percent circle
          drawGlowCircle(ctx, 680, y - 4, 20, percent, medalColor, 'of total')
          
          // Status badge
          let status = '', statusColor = THEME.success
          if (i === 0) status = 'SULTAN 👑'
          else if (i <= 2) status = 'ELITE 💎'
          else if (percent >= 10) status = 'RICH 🤑'
          else if (percent >= 5) status = 'MIDDLE 📈'
          else status = 'POOR 😿'
          
          if (i === 0) statusColor = THEME.gold
          else if (i <= 2) statusColor = THEME.primary
          
          ctx.fillStyle = `${statusColor}30`
          ctx.beginPath()
          ctx.roundRect(770, y - 12, 100, 22, 20)
          ctx.fill()
          ctx.fillStyle = statusColor
          ctx.font = 'bold 9px Arial'
          ctx.textAlign = 'center'
          ctx.fillText(status, 820, y + 1)
          
          ctx.restore()
          y += rowHeight + 5
      })
      
      // Footer ke sath total wealth
      const footerY = H - 55
      drawNeonCard(ctx, 40, footerY - 15, W - 80, 45, THEME.success)
      
      ctx.fillStyle = THEME.textSecondary
      ctx.font = '10px Arial'
      ctx.textAlign = 'left'
      ctx.fillText('💎 Total Wealth', 65, footerY + 2)
      
      ctx.fillStyle = THEME.gold
      ctx.font = 'bold 20px Arial'
      ctx.textAlign = 'left'
      ctx.fillText(formatRupiah(totalKoin), 65, footerY + 24)
      
      ctx.fillStyle = THEME.primary
      ctx.font = 'bold 10px Arial'
      ctx.textAlign = 'right'
      ctx.fillText('❥ bot by Abdul MD', W - 55, footerY + 20)
      
      ctx.fillStyle = THEME.textSecondary
      ctx.font = '9px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(`${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB`, W / 2, H - 12)
      
      return canvas.toBuffer('image/png')
  }
  
  // 🧠 DATA Process ho raha hai
  function getUsersSorted(db, type = 'Rich') {
      const users = Object.entries(db.data.users || {})
          .map(([jid, u]) => ({
              jid,
              shortJid: jid.split('@')[0],
              name: u.name || u.pushName || jid.split('@')[0],
              koin: u.koin || u.money || u.balance || 0
          }))
          .filter(u => u.koin > 0)
      
      return users.sort((a, b) => 
          type === 'kaya' ? b.koin - a.koin : a.koin - b.koin
      )
  }
  
  // 🚀 HANDLER Bunyadi
  async function handler(m, { sock }) {
      await m.react('⏳')
      
      try {
          const db = getDatabase()
          const users = getUsersSorted(db, 'Rich')
          
          if (!users.length) {
              await m.react('❌')
              return m.reply('❌ *Data khali!* Abhi nahi maujood hai jo ke paas hai Coins ye, darling~ Chalein shuru karein nabung! 💰')
          }
          
          const totalKoin = users.reduce((sum, u) => sum + u.koin, 0)
          const topUsers = users.slice(0, 10)
          
          // Banayein image canvas
          const imageBuffer = await drawLeaderboard(users, totalKoin, 'Rich')
          
          // Caption text ke liye jo ga sakta hai dekhein tasveer
          let caption = `╭━━━〔 💰 *TOP 10 SULTAN TERKAYA* 〕━━━⬣\n`
          caption += `┃ *Total Wealth:* ${formatRupiah(totalKoin)}\n`
          caption += `┃ *Total Participant:* ${users.length} shakhs\n`
          caption += `╰━━━━━━━━━━━━━━━━━━━━━⬣\n\n`
          
          topUsers.forEach((u, i) => {
              const medal = i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : '💎'
              caption += `${medal} *${i + 1}.* @${u.shortJid}\n`
              caption += `   └ 💰 ${formatRupiah(u.koin)}\n`
          })
          
          caption += `\n😈 *Abdul MD:* Darling, dekhein wo kaun sirf jo Rich raya~ Mat iri ya, baad mein aap bhi sakta hai toh sultan agar hardworking nabung! 💕`
          
          const mentions = topUsers.map(u => u.jid)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: caption,
              contextInfo: {
                  mentionedJid: mentions
              }
          }, { quoted: m })
          
          await m.react('✅')
          
      } catch (error) {
          console.error('[TopKaya] Error:', error)
          await m.react('❌')
          await m.reply(`❌ *Abdul MD:* Wah error ye darling~ ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
