// cr: Abdul MD
// talash/stickersearch — ek file: metadata + code feature (gabungan se engine2/plugins/talash/stickersearch.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sigstick",
    "stickerfind"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stickerfind (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/stickersearch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stickersearch.js'
  const __hmExports = {};
  /**
   * Name : Sticker Telegram Search
   * Type : ESM
   * Url : https://www.sigstick.com
   */
  const { searchPack, getPack } = require("../../lib/ext/lib/scrape/stickersearch.js");
  
  if (!global.sigstickSession) {
    global.sigstickSession = {}
  }
  
  // ============================================================
  // HANDLER Talash
  // ============================================================
  let handler = async (m, { conn, args, usedPrefix, command }) => {
    if (!args.length) {
      return m.reply(
        `🔎 *Sticker Talash*\n\nMisaal:\n${usedPrefix + command} Abdul MD\n${usedPrefix + command} blue archive`
      )
    }
  
    const query = args.join(' ')
  
    try {
      await m.reply(`🔎 Talash kar raha sticker pack *${query}*...`)
      const packs = await searchPack(query)
      
      if (!packs.length) {
        return m.reply(`❌ Nahi maujood hai sticker pack ke liye *${query}*.`)
      }
  
      const results = packs.slice(0, 10)
      
      // Session per sender
      global.sigstickSession[m.sender] = results
      
      let teks = `╭─「 *SIGSTICK Talash* 」\n` +
                 `│ 🔎 Query: *${query}*\n` +
                 `│ 📦 Total: *${packs.length}*\n` +
                 `╰────────────────\n\n`
                 
      results.forEach((p, i) => {
        teks += `*${i + 1}. ${p.title || 'Baghair Title'}*\n`
        if (p.status) teks += ` Status: ${p.status}\n`
        if (p.id) teks += ` ID: ${p.id}\n`
        if (p.telegramUrl) teks += ` Telegram: ${p.telegramUrl}\n`
        teks += '\n'
      })
      
      teks += `Reply number *1-${results.length}* ke liye bhej raha pack.`
      await m.reply(teks)
      
    } catch (e) {
      console.error('[SIGSTICK Talash]', e)
      await m.reply(`❌ Nakaam talash kar raha sticker pack.\n\n${e.message}`)
    }
  }
  
  // ============================================================
  // REPLY NUMBER
  // ============================================================
  handler.before = async function (m, { conn }) {
    if (!m.text) return
    
    // Support 1 pahunch gaya 10
    if (!/^(10|[1-9])$/.test(m.text.trim())) return
  
    const session = global.sigstickSession?.[m.sender]
    if (!session) return
  
    const number = Number(m.text.trim())
    const pack = session[number - 1]
    
    if (!pack) {
      return m.reply('❌ Number sticker pack ghalat hai.')
    }
  
    delete global.sigstickSession[m.sender]
    await m.reply(`📦 Fetch kar raha hai pack *${pack.title || 'Sticker Pack'}*...`)
  
    try {
      const result = await getPack(pack)
      let stickers = result.stickers || []
      
      if (!stickers.length) {
        return m.reply('❌ Sticker mein pack nahi mila.')
      }
  
      // WhatsApp native sticker pack.
      // Batasi Amount agar Size Package nahi bohot zyada bhaari.
      const limit = stickers.slice(0, 30)
      const stickerList = limit.map(url => ({ data: { url } }))
      
      // Fix: limit[0] ho chuka berupa string URL, toh nahi zaroorat hai .url
      const cover = limit[0]
      
      if (!cover) {
        return m.reply('❌ Cover sticker nahi mila.')
      }
  
      await conn.sendMessage(
        m.chat, 
        {
          cover: { url: cover },
          stickers: stickerList,
          name: pack.title || 'SigStick Pack',
          publisher: 'Abdul MD',
          description: 'Abdul MD ᴍᴅ ʙy Abdul MD'
        }, 
        { quoted: m }
      )
      
    } catch (e) {
      console.error('[SIGSTICK PACK]', e)
      await m.reply(`❌ Nakaam fetch kar raha hai sticker pack.\n\n${e.message}`)
    }
  }
  
  
  // ============================================================
  // COMMAND
  // ============================================================
  handler.help = ['stickersearch <keyword>']
  handler.tags = ['sticker']
  handler.command = /^(stickersearch|stickerfind|sigstick)$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
