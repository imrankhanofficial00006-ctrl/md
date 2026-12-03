// cr: Abdul MD
// game/game-tebakkata — ek file: metadata + code feature (gabungan se engine2/plugins/game/game-tebakkata.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tk"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tk (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/game-tebakkata", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/game-tebakkata.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const timeout = 2 * 60 * 1000 // 2 minute
  const reward = 5000
  
  let handler = async (m, { conn }) => {
    conn.tebakKata = conn.tebakKata || {}
  
    let id = m.chat
  
    if (conn.tebakKata[id]) {
      return m.reply('❗ Abhi bhi maujood hai game Guess Word jo walking chat mein ye!')
    }
  
    try {
      let res = await axios.get('https://api.siputzx.my.id/api/games/tebakkata')
  
      if (!res.data.status) throw 'API error'
  
      let data = res.data.data
  
      conn.tebakKata[id] = {
        soal: data.soal,
        jawaban: data.jawaban.toUpperCase(),
        time: Date.now()
      }
  
      await conn.sendMessage(m.chat, {
        text: `🧩 *GUESS WORD*
 
 ❓ Question:
 ${data.soal}
 
 💡 Hint:
 Merge karein sab Word upar ban gaya ek jawab.
 
 ⏳ Waqt: 2 minute
 🎁 Reward: ${reward} XP
 
 Type karein jawabanmu!`
      }, {
        quoted: m
      })
  
  
      setTimeout(() => {
        if (conn.tebakKata[id]) {
          conn.sendMessage(id, {
            text: `⏰ Waqt khatam!
  
  Jawabannya:
  *${conn.tebakKata[id].jawaban}*`
          })
  
          delete conn.tebakKata[id]
        }
      }, timeout)
  
  
    } catch (e) {
      console.error(e)
      m.reply('❌ Nakaam fetch kar raha hai Question Guess Word!')
    }
  }
  
  
  handler.help = ['tebakkata']
  handler.tags = ['game']
  handler.command = /^(tebakkata|tk)$/i
  handler.limit = true
  
  const __hmDefault = handler
  
  
  // ===============================
  // Check karein Jawab
  // ===============================
  
  handler.before = async function (m, { conn }) {
  
    conn.tebakKata = conn.tebakKata || {}
  
    let id = m.chat
    let game = conn.tebakKata[id]
  
    if (!game) return
  
    // mandatory reply paigham Question
    if (!m.quoted) return
  
    // check karein kya reply ke paigham bot Guess Word
    if (!m.quoted.text?.includes('TEBAK KATA')) return
  
    if (!m.text) return
  
  
    let answer = m.text
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '')
  
  
    let correct = game.jawaban
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '')
  
  
    if (answer === correct) {
  
      let user = global.db.data.users[m.sender]
  
      if (user) {
        user.exp += reward
      }
  
      await conn.sendMessage(m.chat, {
        text: `🎉 *Sahi!*
  
  Jawab:
  ✅ ${game.jawaban}
  
  👤 Penjawab:
  @${m.sender.split('@')[0]}
  
  🎁 +${reward} XP`,
        mentions: [m.sender]
      }, {
        quoted: m
      })
  
  
      delete conn.tebakKata[id]
  
    } else {
  
      m.reply('❌ Jawab ghalat!')
    }
  }
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
