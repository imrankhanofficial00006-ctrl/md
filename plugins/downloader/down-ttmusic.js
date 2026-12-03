// cr: Abdul MD
// downloader/down-ttmusic — ek file: metadata + code feature (gabungan se engine2/plugins/downloader/down-ttmusic.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tta"
  ],
  "category": "downloader",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tta (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloader").split('\\').join('/')
module.exports = __hm.plugin("downloader/down-ttmusic", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/down-ttmusic.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  const { extractTikTokUrl, resolveTikTokUrl } = require("../../lib/ext/lib/scrape/tiktok.js");
  
  let handler = async (m, { text, usedPrefix, command, conn }) => {
    try {
      const input = m.quoted ? m.quoted.text : text
  
      if (!input) {
        return m.reply(`Bhejein ${usedPrefix + command} url_tiktok`)
      }
      await m.reply(wait);
  
      // Received link tiktok.com (www/vm/vt/m, /t/xxx) aur tt.site/t/xxx
      const url = extractTikTokUrl(input)
  
      if (!url) {
        return m.reply(`Link jo aap dein ghalat hai`)
      }
  
      const data = await getTikTok(url)
  
      if (!data) {
        return m.reply('TIMEOUT')
      }
  
      /*
      ============================
          DATA TIKTOK
      ============================
      */
      const nickname = data.author?.nickname || data.author?.name || '-'
      const username = data.author?.unique_id || data.author?.uniqueId || '-'
      const title = data.title || data.desc || '-'
        
      // Fetch kar raha hai link audio
      const audioUrl = 
        data.music || 
        data.audio || 
        data.music_url || 
        data.music_info?.url ||
        data.music_info?.playUrl
  
      if (!audioUrl) {
        return m.reply('❌ Audio/Music TikTok nahi mila.')
      }
  
      const caption =
  `*[ Tiktok Audio Downloader ]*
  
  • Nickname: ${nickname}
  • Username: @${username}
  • Title: ${title}
  
  🎵 _Sedang bhej raha audio..._`
  
      // Bhejein text maloomat
      await m.reply(caption)
      
      await delay(1000)
  
      // Bhejein Audio
      await conn.sendMessage(
        m.chat, 
        { 
          audio: { url: audioUrl }, 
          mimetype: 'audio/mpeg',
          ptt: false // Tabdeel karein ke true agar chahte hain bheja gaya ke taur par Awaz Note (VN)
        }, 
        { quoted: m }
      )
  
    } catch (e) {
      console.error(e)
      return m.reply('❌ Koi error aa gaya hai waqt download Audio TikTok.')
    }
  }
  
  handler.help = ['ttaudio', 'ttmp3']
  handler.tags = ['download']
  handler.command = /^(ttaudio|ttmp3|tiktokaudio|tta)$/i
  handler.limit = true
  
  const __hmDefault = handler
  
  // ===============================
  // GET TIKTOK WITH FALLBACK
  // ===============================
  
  async function getTikTok(url) {
    let data = await fetchTikTok(url)
    if (data) return data
  
    const resolved = await resolveTikTokUrl(url)
    if (resolved && resolved !== url) return fetchTikTok(resolved)
  
    return null
  }
  
  async function fetchTikTok(url) {
    // PRIMARY : TIKWM
    try {
      const res = await (
        await fetch(
          `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`
        )
      ).json()
  
      if (res?.data) {
        return res.data
      }
    } catch {}
  
    // FALLBACK : SIPUTZX
    try {
      const res = await (
        await fetch(
          `https://api.siputzx.my.id/api/d/tiktok?url=${encodeURIComponent(url)}`
        )
      ).json()
  
      if (res?.data) {
        const d = res.data
        return {
          title: d.title || d.desc,
          author: d.author,
          music: d.music || d.audio || d.music_url || d.music_info?.url
        }
      }
    } catch {}
  
    return null
  }
  
  // ===============================
  // DELAY
  // ===============================
  
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
