// cr: Abdul MD
// game/game-tebakheroml — ek file: metadata + code feature (gabungan se engine2/plugins/game/game-tebakheroml.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tebakheroml",
    "whohero"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tebakheroml (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/game-tebakheroml", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/game-tebakheroml.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }
  
  function rewardLimit(sender) {
    let hadiah = Math.floor(Math.random() * 10) + 1
    let user = global.db.data.users[sender]
    if (user) {
      if (!user.limit) user.limit = 0
      user.limit += hadiah
    }
    return hadiah
  }
  
  function winnerText(sender, hadiah, gameName, answerExtra) {
    return `🎉 *Sahi!*\n\n🎮 Game : ${gameName}\n👤 Winner: @${sender.split('@')[0]}\n🎁 Reward: +${hadiah} Limit${answerExtra ? '\n' + answerExtra : ''}`
  }
  
  let timeout = 60000
  
  let handler = async (m, { conn, usedPrefix, command }) => {
    conn.game = conn.game || {}
    const id = 'tebakheroml-' + m.chat
  
    if (command === 'tebakheroml') {
      if (id in conn.game) return m.reply('Abhi bhi maujood hai Question jo abhi nahi terjawab!')
  
      let data
      try {
        const res = await axios.get('https://api.deline.web.id/game/tebakheroml')
        if (!res.data || !res.data.result) throw new Error('invalid')
        data = res.data.result
      } catch (e) {
        return m.reply('Nakaam fetch kar raha hai data hero, koshish karein dobara.')
      }
  
      const answer = normalize(data.jawaban)
      const clue = data.deskripsi || 'Maujood nahi hai Description.'
      let caption = `🎮 *GUESS KAREIN HERO ML*
 Dekhein tasveer neeche diye gaye aur Guess karein heronya!
 
 Timeout: *${timeout / 1000} second*
  Clue: ${clue}
 Type karein *${usedPrefix}whohero* ke liye madad
  Reward: Limit Random`.trim()
      let msg = await conn.sendFile(m.chat, data.img, 'hero.jpg', caption, m)
  
      conn.game[id] = {
        msg,
        jawaban: answer,
        rawJawaban: data.jawaban,
        isGame: true,
        timeout: setTimeout(() => {
          if (conn.game[id]) {
            conn.reply(m.chat, `⏳ *Waqt khatam!*
  Jawabannya hai: *${data.jawaban}*`, conn.game[id].msg || m)
            delete conn.game[id]
          }
        }, timeout)
      }
    }
  
    if (command === 'whohero') {
      if (!(id in conn.game)) return m.reply('Nahi maujood hai game on.')
      let ans = conn.game[id].rawJawaban || conn.game[id].jawaban
      let hint = ans[0] + '_'.repeat(Math.max(ans.length - 2, 1)) + ans.slice(-1)
      return m.reply(`🧩 *Hint:* ${hint}`)
    }
  }
  
  handler.all = async function (m) {
    this.game = this.game || {}
    const id = 'tebakheroml-' + m.chat
    if (!(id in this.game)) return
  
    let text = normalize(m.text)
    if (!text) return
    let room = this.game[id]
    if (text === room.jawaban || text.includes(room.jawaban) || room.jawaban.includes(text)) {
      clearTimeout(room.timeout)
      let hadiah = rewardLimit(m.sender)
      this.reply(m.chat, winnerText(m.sender, hadiah, 'Guess karein Hero ML', `Jawab: *${room.rawJawaban}*`), room.msg || m, { mentions: [m.sender] })
      delete this.game[id]
      return true
    }
  }
  
  handler.help = ['tebakheroml']
  handler.tags = ['game']
  handler.command = /^(tebakheroml|whohero)$/i
  handler.limit = false
  const __hmDefault = handler
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
