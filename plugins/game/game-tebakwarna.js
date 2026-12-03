// cr: Abdul MD
// game/game-tebakwarna — ek file: metadata + code feature (gabungan se engine2/plugins/game/game-tebakwarna.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "whowarna"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature whowarna (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/game-tebakwarna", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/game-tebakwarna.js'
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
  
  async function scrapeWarna() {
    try {
      const res = await axios.get('https://raw.githubusercontent.com/siputzx/databasee/main/games/butawarna.json', { timeout: 30000 })
      const list = res.data.filter(v => v.correct && v.image && v.image.startsWith('http'))
      if (!list.length) throw new Error('Database Color ghalat hai')
      const pick = list[Math.floor(Math.random() * list.length)]
      return { img: pick.image, answer: String(pick.correct) }
    } catch (e) {
      throw new Error('Nakaam fetch kar raha hai data Color!')
    }
  }
  
  let timeout = 60000
  
  let handler = async (m, { conn, command }) => {
    conn.tebakwarna = conn.tebakwarna || {}
    const chat = m.chat
    let room = conn.tebakwarna[chat]
  
    if (command === 'tebakwarna') {
      if (room && room.jawaban) return m.reply('❌ Abhi bhi maujood hai Question jo abhi nahi terjawab!', m)
      let data
      try { data = await scrapeWarna() } catch (e) { return m.reply('❌ Nakaam fetch kar raha hai data Color!', m) }
      await conn.sendFile(chat, data.img, 'warna.jpg', `🎨 *TES BUTA COLOR (Ishihara)*
 
 Aap dekh raha hai number kitna par tasveer ye?
 ⏳ Timeout: *${timeout / 1000} second*
 Jawab seedha.`, m)
  
      conn.tebakwarna[chat] = {
        jawaban: normalize(data.answer),
        rawJawaban: data.answer,
        player: m.sender,
        isGame: true,
        timeout: setTimeout(() => {
          conn.reply(chat, `❌ Waqt khatam!
  Jawab: *${data.answer}*`)
          delete conn.tebakwarna[chat]
        }, timeout)
      }
    }
  
    if (command === 'whowarna') {
      room = conn.tebakwarna[chat]
      if (!room || !room.jawaban) return m.reply('❌ Nahi maujood hai game on.', m)
      let ans = room.rawJawaban || room.jawaban
      let hint = ans[0] + '_'.repeat(Math.max(ans.length - 2, 1)) + ans[ans.length - 1]
      return m.reply(`🧩 *KLU:* ${hint}`, m)
    }
  }
  
  handler.all = async function (m) {
    this.tebakwarna = this.tebakwarna || {}
    const room = this.tebakwarna[m.chat]
    if (!room || !room.jawaban) return
    let text = normalize(m.text)
    if (!text) return
  
    if (text === room.jawaban) {
      clearTimeout(room.timeout)
      let hadiah = rewardLimit(m.sender)
      this.reply(m.chat, winnerText(m.sender, hadiah, 'Guess karein Color', `Jawab: *${room.rawJawaban}*`), m, { mentions: [m.sender] })
      delete this.tebakwarna[m.chat]
      return true
    }
  }
  
  handler.help = ['tebakwarna']
  handler.tags = ['game']
  handler.command = /^(tebakwarna|whowarna)$/i
  handler.limit = false
  const __hmDefault = handler
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
