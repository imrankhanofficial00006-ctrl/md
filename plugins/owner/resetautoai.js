// cr: Abdul MD
// owner/resetautoai — ek file: metadata + code feature (gabungan se engine2/plugins/owner/resetautoai.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "resetautoai"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature resetautoai (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/resetautoai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resetautoai.js'
  const __hmExports = {};
  let handler = async (m, { conn }) => {
    try {
      const sender = String(m.sender || '').split('@')[0].split(':')[0]
  
      const ownerList = Array.isArray(global.haimiyaOwner) ? global.haimiyaOwner : []
      const isOwner = ownerList.some(v => {
        const number = Array.isArray(v) ? v[0] : v
        return String(number).replace(/\D/g, '') === sender
      })
  
      if (!isOwner) {
        return m.reply('❌ Sirf owner ke liye hai bot.')
      }
  
      if (!global.aiSessions) global.aiSessions = {}
      if (!global.groupContext) global.groupContext = {}
  
      // Reset session AI owner par chat ye
      const sessionId = `${m.chat}:${sender}`
      delete global.aiSessions[sessionId]
  
      // Reset tamam context AutoAI par chat ye
      delete global.groupContext[m.chat]
  
      return m.reply(
        '╭─〔 🔄 RESET AUTOAI 〕─╮\n' +
        '│ ✅ Session AutoAI direset\n' +
        '│ 🧠 NoteGPT session: RESET\n' +
        '│ 🤖 Omegatech session: RESET\n' +
        '│ 💬 Group context: RESET\n' +
        '│ 📜 History AI: RESET\n' +
        '╰──────────────────╯'
      )
    } catch (e) {
      console.log('[RESET AUTOAI ERROR]', e?.stack || e?.message || e)
      return m.reply('❌ Nakaam mereset AutoAI.')
    }
  }
  
  handler.help = ['resetautoai']
  handler.tags = ['owner']
  handler.command = /^resetautoai$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
