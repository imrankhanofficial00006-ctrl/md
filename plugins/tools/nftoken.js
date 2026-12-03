// cr: Abdul MD
// tools/nftoken — ek file: metadata + code feature (gabungan se engine6/plugins/tools/nftoken.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "nftoken",
  "command": ["nft"],
  "category": "tools",
  "desc": "Command nftoken",
  "usage": "nftoken",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/nftoken", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nftoken.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  const __ni_0 = await __haimiya_imp("axios"); const axios = __ni_0.default;
  // plugins/nftoken.mjs
  /*
 📌 Name Feature: NF Token Generator (Netflix)
 🏷️ Type: Plugin ESM
 📝 Description: Generate NF Token Netflix via API Omegatech
 🌐 Base URL: https://api.omegatech.app
  📌 Command: .nftoken
  */
  
  
  
  const CONFIG = {
    BASE_URL: 'https://api.omegatech.app/api/tools/Nftoken',
    TIMEOUT: 30000,
    USER_AGENT: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
  }
  
  // ===============================
  // GENERATE NF TOKEN
  // ===============================
  async function generateNftoken() {
    try {
      const res = await axios.get(CONFIG.BASE_URL, {
        params: { action: 'generate' },
        timeout: CONFIG.TIMEOUT,
        headers: {
          'User-Agent': CONFIG.USER_AGENT,
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'en-US,en;q=0.9,id;q=0.8'
        }
      })
  
      const data = res.data
  
      if (!data.success || !data.data?.token) {
        return {
          success: false,
          error: data.message || 'Failed generate token'
        }
      }
  
      return {
        success: true,
        token: data.data.token,
        links: data.data.links,
        generatedAt: data.data.generatedAt,
        source: data.source,
        attribution: data.attribution
      }
  
    } catch (error) {
      if (error.response?.status === 429) {
        return {
          success: false,
          error: 'Rate limit! Intezar karein kuch waqt dobara.'
        }
      }
      return {
        success: false,
        error: error.response?.data?.message || error.message
      }
    }
  }
  
  // ===============================
  // HANDLER BOT
  // ===============================
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    await m.reply('⏳ *Generating NF Token...*\n\nMeherbani kar ke thora intezar karein.')
  
    const result = await generateNftoken()
  
    if (!result.success) {
      return m.reply(`❌ *Nakaam Generate Token*\n\n${result.error}`)
    }
  
    const { token, links, generatedAt, source, attribution } = result
  
    // Truncate token banayein display (taake nahi kepanjangan)
    const tokenShort = token.length > 50
      ? `${token.slice(0, 50)}...`
      : token
  
    let caption = `🎬 *NETFLIX NF TOKEN*\n`
    caption += `═══════════════════\n\n`
    caption += `📅 *Generated:* ${new Date(generatedAt).toLocaleString('id-ID')}\n`
    caption += `🌐 *Source:* ${source || 'Omegatech'}\n`
    caption += `👤 *Attribution:* ${attribution || '@Omegatech-01'}\n\n`
  
    caption += `🔑 *Token:*\n\`\`\`${tokenShort}\`\`\`\n\n`
  
    caption += `🔗 *Login Links:*\n\n`
    caption += `💻 *PC / Browser:*\n${links.pc}\n\n`
    caption += `📱 *Android:*\n${links.android}\n\n`
    caption += `📺 *TV (6 digit PIN):*\n${links.tv6}\n\n`
    caption += `📺 *TV (8 digit PIN):*\n${links.tv8}\n\n`
  
    caption += `📌 *Method Istemal karein:*\n`
    caption += `1. Chunein link ke mutabiq device aap\n`
    caption += `2. Kholein browser mein / app Netflix\n`
    caption += `3. Automatic login baghair password\n\n`
  
    caption += `⚠️ *Token ye bersifat temporary.* Istemal karein secepatnya!`
  
    return conn.sendMessage(m.chat, { text: caption }, { quoted: m })
  }
  
  // ===============================
  // METADATA
  // ===============================
  handler.help = ['nftoken']
  handler.tags = ['tools']
  handler.command = /^(nftoken|nft|netflixtoken)$/i
  handler.limit = true
  
  const __haimiya_default = handler;
  ;return { default: __haimiya_default, get "generateNftoken"() { return generateNftoken; } };
  }
  
  return module.exports
})
