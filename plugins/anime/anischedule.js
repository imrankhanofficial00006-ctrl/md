// cr: Abdul MD
// anime/anischedule — ek file: metadata + code feature (gabungan se engine7/plugins/anime/anischedule.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "anischedule",
  "command": [
    "anischedule",
    "animejadwal",
    "jadwalanime",
    "animeday"
  ],
  "category": "anime",
  "desc": "Show kar raha hai Schedule tayang anime Season ye (lein se API livechart)",
  "usage": ".anischedule [Day] [Season]",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/anischedule", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anischedule.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { createCanvas } = require("@napi-rs/canvas");
  const pluginConfig = {
      name: 'anischedule',
      alias: ['animejadwal', 'jadwalanime', 'animeday', ],
      category: 'anime',
      description: 'Show kar raha hai Schedule tayang anime Season ye (lein se API livechart)',
      usage: '.anischedule [din] [Season]',
      example: '.anischedule\n.anischedule Monday\n.anischedule spring-2025',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  // ============ Abdul MD THEME ============
  const THEME = {
      bg: '#0a050f',
      primary: '#ff2a6d',
      secondary: '#ff69b4',
      textPrimary: '#ffffff',
      textSecondary: '#ff99bb',
      glow: '#ff2a6d',
      cardBg: '#1a0b1a'
  }
  
  // Mapping din (Indonesia ke English)
  const dayMap = {
      'senin': 'monday', 'sen': 'monday',
      'selasa': 'tuesday', 'sel': 'tuesday',
      'rabu': 'wednesday', 'rab': 'wednesday',
      'kamis': 'thursday', 'kam': 'thursday',
      'jumat': 'friday', 'jum': 'friday',
      'sabtu': 'saturday', 'sab': 'saturday',
      'minggu': 'sunday', 'min': 'sunday',
      'monday': 'monday', 'tuesday': 'tuesday', 'wednesday': 'wednesday',
      'thursday': 'thursday', 'friday': 'friday', 'saturday': 'saturday', 'sunday': 'sunday'
  }
  
  const hariIndonesia = {
      'monday': 'Monday', 'tuesday': 'Tuesday', 'wednesday': 'Wednesday',
      'thursday': 'Thursday', 'friday': 'Friday', 'saturday': 'Saturday', 'sunday': 'Week'
  }
  
  // Mapping Season
  const seasonMap = {
      'winter': 'winter', 'spring': 'spring', 'summer': 'summer', 'fall': 'fall',
      'dingin': 'winter', 'semi': 'spring', 'panas': 'summer', 'gugur': 'fall'
  }
  
  // ============ API ENDPOINTS ============
  // 1. AniStation Schedule API (scrape se livechart.me)
  const ANISTATION_API = "https://ani-station-schedule-api.vercel.app"
  
  // 2. Jikan API (MyAnimeList) - banayein fallback
  const JIKAN_API = "https://api.jikan.moe/v4"
  
  // 3. Fallback data (agar API Dead)
  const FALLBACK_SCHEDULES = {
      'spring-2025': [
          { title: "Aur DA Aur Season 2", time: "23:00", studio: "Science SARU", day: "thursday" },
          { title: "Spy x Family Season 3", time: "23:00", studio: "Wit Studio/CloverWorks", day: "saturday" },
          { title: "Jujutsu Kaisen: Shimetsu Kaiyuu", time: "23:56", studio: "MAPPA", day: "thursday" },
          { title: "One Piece", time: "09:30", studio: "Toei Animation", day: "sunday" },
          { title: "Solo Leveling Season 2", time: "00:00", studio: "A-1 Pictures", day: "saturday" }
      ],
      'summer-2025': [
          { title: "Oshi no Ko Season 3", time: "23:00", studio: "Doga Kobo", day: "wednesday" },
          { title: "Kaiju No. 8 Season 2", time: "23:00", studio: "Production I.G", day: "saturday" }
      ]
  }
  
  // ============ FUNCTION ============
  
  // Lein Schedule se API
  async function fetchScheduleFromAPI(seasonYear = null) {
      try {
          // Tentukan Season & saal
          let seasonQuery = seasonYear
          
          if (!seasonQuery) {
              const now = new Date()
              const month = now.getMonth()
              const year = now.getFullYear()
              
              let season = 'spring'
              if (month >= 0 && month <= 2) season = 'winter'
              else if (month >= 3 && month <= 5) season = 'spring'
              else if (month >= 6 && month <= 8) season = 'summer'
              else season = 'fall'
              
              seasonQuery = `${season}-${year}`
          }
          
          console.log(`[AniSchedule] Fetching schedule for: ${seasonQuery}`)
          
          // Koshish karein ke AniStation API
          try {
              const response = await axios.get(`${ANISTATION_API}/${seasonQuery}`, {
                  timeout: 10000,
                  headers: { 'User-Agent': 'Abdul MD/1.0' }
              })
              
              if (response.data && Array.isArray(response.data)) {
                  return { success: true, data: response.data, source: 'anistation', season: seasonQuery }
              }
          } catch (e) {
              console.log('[AniSchedule] AniStation API error:', e.message)
          }
          
          // Fallback ke Jikan API (talash karein seasonal anime)
          try {
              const [season, year] = seasonQuery.split('-')
              const response = await axios.get(`${JIKAN_API}/seasons/${year}/${season}`, {
                  timeout: 10000,
                  params: { limit: 50, sfw: true }
              })
              
              if (response.data && response.data.data) {
                  const schedules = response.data.data.map(anime => ({
                      title: anime.title,
                      english_title: anime.title_english || null,
                      time: anime.broadcast?.time || "TBA",
                      day: anime.broadcast?.day_of_week?.toLowerCase() || "unknown",
                      studio: anime.studios?.[0]?.name || "Unknown",
                      episodes: anime.episodes || "?",
                      score: anime.score || "N/A",
                      image: anime.images?.jpg?.image_url
                  }))
                  return { success: true, data: schedules, source: 'jikan', season: seasonQuery }
              }
          } catch (e) {
              console.log('[AniSchedule] Jikan API error:', e.message)
          }
          
          // Fallback aakhri: data hardcode
          if (FALLBACK_SCHEDULES[seasonQuery]) {
              return { success: true, data: FALLBACK_SCHEDULES[seasonQuery], source: 'fallback', season: seasonQuery }
          }
          
          // Fallback default
          return { success: true, data: FALLBACK_SCHEDULES['spring-2025'], source: 'fallback', season: 'spring-2025', isDefault: true }
          
      } catch (err) {
          console.error('[AniSchedule] Error:', err)
          return { success: false, error: err.message }
      }
  }
  
  // Filter Schedule ki bunyad par din
  function filterByDay(schedules, day) {
      if (!day) return schedules
      return schedules.filter(s => s.day && s.day.toLowerCase() === day)
  }
  
  // Render tasveer Schedule ke canvas
  async function renderSchedule(schedules, season, filterDay = null, source = 'api') {
      const W = 650
      let H = 300 + Math.min(schedules.length, 15) * 60
      H = Math.min(H, 800)
      
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext('2d')
      
      // Background
      const grad = ctx.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, '#0a050f')
      grad.addColorStop(1, '#1a0b1a')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)
      
      // Header
      ctx.fillStyle = THEME.primary
      ctx.font = 'bold 22px "Segoe UI"'
      ctx.textAlign = 'center'
      ctx.shadowColor = THEME.glow
      ctx.shadowBlur = 10
      ctx.fillText('🦋 ANIME SCHEDULE 🦋', W/2, 40)
      ctx.shadowBlur = 0
      
      ctx.fillStyle = THEME.textSecondary
      ctx.font = '12px "Segoe UI"'
      let seasonText = season.toUpperCase()
      if (filterDay) seasonText += ` - ${hariIndonesia[filterDay] || filterDay}`
      ctx.fillText(seasonText, W/2, 65)
      
      let y = 95
      const maxShow = 12
      
      for (let i = 0; i < Math.min(schedules.length, maxShow); i++) {
          const anime = schedules[i]
          
          // Card background
          ctx.fillStyle = `${THEME.cardBg}cc`
          ctx.fillRect(20, y - 12, W - 40, 50)
          
          // Naam anime
          ctx.fillStyle = THEME.primary
          ctx.font = 'bold 13px "Segoe UI"'
          ctx.textAlign = 'left'
          let title = anime.title.length > 30 ? anime.title.substring(0, 27) + '...' : anime.title
          ctx.fillText(`${i+1}. ${title}`, 35, y + 5)
          
          // Studio & Waqt
          ctx.fillStyle = THEME.textSecondary
          ctx.font = '10px "Segoe UI"'
          let info = `${anime.studio || 'Unknown'}`
          if (anime.time && anime.time !== 'TBA') info += ` • 🕐 ${anime.time}`
          if (anime.day && hariIndonesia[anime.day]) info += ` • 📆 ${hariIndonesia[anime.day]}`
          ctx.fillText(info, 35, y + 22)
          
          // Score & Episodes
          if (anime.score && anime.score !== 'N/A') {
              ctx.fillStyle = THEME.secondary
              ctx.font = '10px "Segoe UI"'
              ctx.fillText(`⭐ ${anime.score}`, W - 50, y + 5)
          }
          
          y += 52
      }
      
      if (schedules.length > maxShow) {
          ctx.fillStyle = THEME.textSecondary
          ctx.font = '10px "Segoe UI"'
          ctx.fillText(`+ ${schedules.length - maxShow} anime baqi...`, W/2, y + 10)
      }
      
      // Source data
      ctx.fillStyle = `${THEME.textSecondary}80`
      ctx.font = '9px "Segoe UI"'
      ctx.fillText(`📡 Source: ${source} | ❥ Abdul MD`, W/2, H - 12)
      
      return canvas.toBuffer('image/png')
  }
  
  // Format caption text (fallback agar tasveer nakaam)
  function formatCaption(schedules, season, filterDay = null, source = 'api') {
      let caption = `🦋 *Abdul MD ANIME SCHEDULE* 🦋\n\n`
      caption += `📅 *Season:* ${season.toUpperCase()}\n`
      if (filterDay) caption += `📆 *Din:* ${hariIndonesia[filterDay] || filterDay}\n`
      caption += `📡 *Source:* ${source}\n`
      caption += `━━━━━━━━━━━━━━━━━━━━\n\n`
      
      const maxShow = 12
      for (let i = 0; i < Math.min(schedules.length, maxShow); i++) {
          const anime = schedules[i]
          caption += `*${i+1}. ${anime.title}*\n`
          caption += `📀 Studio: ${anime.studio || 'Unknown'}\n`
          if (anime.time && anime.time !== 'TBA') caption += `🕐 Rilis: ${anime.time}\n`
          if (anime.day && hariIndonesia[anime.day]) caption += `📆 Din: ${hariIndonesia[anime.day]}\n`
          if (anime.episodes) caption += `📺 Episode: ${anime.episodes}\n`
          if (anime.score && anime.score !== 'N/A') caption += `⭐ Score: ${anime.score}\n`
          caption += `━━━━━━━━━━━━━━━━━━━━\n`
      }
      
      if (schedules.length > maxShow) {
          caption += `\n*+ ${schedules.length - maxShow} anime baqi...*\n`
      }
      
      caption += `\n💕 *Abdul MD:* ${['Selamat nonton darling~', 'Bhoolna mat update episode ya!', 'Ayo tonton anime baru~'][Math.floor(Math.random() * 3)]} 🦋`
      
      return caption
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      let dayFilter = null
      let seasonQuery = null
      
      // Parse argumen
      for (const arg of args) {
          const lowerArg = arg.toLowerCase()
          if (dayMap[lowerArg]) {
              dayFilter = dayMap[lowerArg]
          } else if (lowerArg.includes('-')) {
              seasonQuery = lowerArg
          } else if (seasonMap[lowerArg]) {
              const now = new Date()
              seasonQuery = `${seasonMap[lowerArg]}-${now.getFullYear()}`
          }
      }
      
      await m.react('⏳')
      
      try {
          await m.reply('🦋 *Abdul MD:* Ho raha fetch kar raha hai Schedule anime Latest, darling~ thora intezar karein ya! 💕')
          
          // Lein data se API
          const result = await fetchScheduleFromAPI(seasonQuery)
          
          if (!result.success || !result.data || result.data.length === 0) {
              await m.react('❌')
              return m.reply(`❌ Nakaam fetch kar raha hai Schedule anime!\n\nBaad mein dobara koshish karein ya darling~ 🦋`)
          }
          
          let schedules = result.data
          let filteredSchedules = schedules
          
          if (dayFilter) {
              filteredSchedules = filterByDay(schedules, dayFilter)
              if (filteredSchedules.length === 0) {
                  return m.reply(`📆 *Schedule Anime Din ${hariIndonesia[dayFilter]}*\n\nNahi maujood hai anime jo rilis din ${hariIndonesia[dayFilter]} mein Season ${result.season.toUpperCase()}, darling~\n\n🦋 Koshish karein check karein Season doosra ya din doosra ya~ 💕`)
              }
          }
          
          // Dikhayein source di caption
          let sourceName = 'API'
          if (result.source === 'anistation') sourceName = 'LiveChart (AniStation)'
          else if (result.source === 'jikan') sourceName = 'MyAnimeList (Jikan)'
          else if (result.source === 'fallback') sourceName = 'Database (Fallback)'
          if (result.isDefault) sourceName += ' (Default)'
          
          // Koshish karein banayein tasveer
          try {
              const imgBuffer = await renderSchedule(filteredSchedules, result.season, dayFilter, sourceName)
              await sock.sendMessage(m.chat, {
                  image: imgBuffer,
                  caption: formatCaption(filteredSchedules, result.season, dayFilter, sourceName)
              }, { quoted: m })
          } catch (imgErr) {
              console.error('[AniSchedule] Canvas error:', imgErr)
              await m.reply(formatCaption(filteredSchedules, result.season, dayFilter, sourceName))
          }
          
          await m.react('✅')
          
      } catch (err) {
          console.error('[AniSchedule] Error:', err)
          await m.react('❌')
          await m.reply(`❌ *Error:* ${err.message}\n\nBaad mein dobara koshish karein ya darling~ 🦋`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
