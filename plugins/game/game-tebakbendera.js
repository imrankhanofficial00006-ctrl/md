// cr: Abdul MD
// game/game-tebakbendera — ek file: metadata + code feature (gabungan se engine2/plugins/game/game-tebakbendera.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tbendera",
    "who",
    "whoflag"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tbendera (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/game-tebakbendera", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/game-tebakbendera.js'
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
  
  function randomLimit() {
    return Math.floor(Math.random() * 10) + 1
  }
  
  async function scrapeFlag() {
    try {
      const res = await axios.get("https://flagcdn.com/en/codes.json", { timeout: 30000 })
      const data = res.data
      const keys = Object.keys(data)
      const code = keys[Math.floor(Math.random() * keys.length)]
      return {
        name: data[code],
        answer: normalize(data[code]),
        img: `https://flagcdn.com/w640/${code}.png`,
      }
    } catch {
      const fb = await axios.get(
        "https://raw.githubusercontent.com/BochilTeam/database/master/games/tebakbendera2.json",
        { timeout: 30000 }
      )
      const d = fb.data[Math.floor(Math.random() * fb.data.length)]
      let name = d.name || d.country
      return {
        name,
        answer: normalize(name),
        img: d.img || d.flag,
      }
    }
  }
  
  let timeout = 60000
  
  let handler = async (m, { conn, command, isAdmin, isOwner }) => {
    global.tebakbendera = global.tebakbendera || {}
    const chat = m.chat
    const room = global.tebakbendera[chat] || {}
  
    if (command === "tebakbendera" || command === "tbendera") {
      if (room.answer)
        return conn.reply(chat, "Abhi bhi maujood hai Question abhi nahi terjawab chat mein ye.", m)
  
      const data = await scrapeFlag()
  
      await conn.sendMessage(
        chat,
        {
          image: { url: data.img },
          caption:
            "🗺️ *GUESS FLAG*\n\nYe Flag Country kya?\n⏳ Time: *60 second*\nType karein Answer seedha.\nType karein *.whoflag* ke liye klu."
        },
        { quoted: m }
      )
  
      global.tebakbendera[chat] = {
        answer: data.answer,
        answerOriginal: data.name,
        player: m.sender,
        isGame: true,
        timer: setTimeout(() => {
          conn.reply(chat, `❌ Waqt khatam!\nAnswer: *${data.name}*`)
          delete global.tebakbendera[chat]
        }, timeout),
      }
    }
  
    if (command === "whoflag") {
      if (!room.answer) return conn.reply(chat, "❌ Maujood nahi hai game Active.", m)
      if (!isAdmin && !isOwner)
        return conn.reply(chat, "❌ Klu sirf ke liye admin/owner.", m)
  
      const ans = room.answerOriginal || room.answer
      const hint = ans[0] + "_".repeat(Math.max(ans.length - 2, 1)) + ans.slice(-1)
      return conn.reply(chat, `🧩 *KLU:* ${hint}`, m)
    }
  
    if (command === "who") {
      if (!room.player) return conn.reply(chat, "❌ Maujood nahi hai game Active.", m)
      return conn.reply(chat, `👤 Player: @${room.player.split("@")[0]}`, m, { mentions: [room.player] })
    }
  }
  
  handler.all = async function (m) {
    const room = global.tebakbendera && global.tebakbendera[m.chat]
    if (!room || !room.answer) return
  
    const text = normalize(m.text)
    if (!text) return
  
    if (text === room.answer || text.includes(room.answer) || room.answer.includes(text)) {
      clearTimeout(room.timer)
  
      let hadiah = randomLimit()
      let user = global.db.data.users[m.sender]
      if (user) {
        if (!user.limit) user.limit = 0
        user.limit += hadiah
      }
  
      await this.reply(
        m.chat,
        `✅ *Sahi!* 🎉\n\n👤 Winner: @${m.sender.split('@')[0]}\nAnswer: *${room.answerOriginal || room.answer}*\n🎁 Reward: +${hadiah} Limit`,
        m,
        { mentions: [m.sender] }
      )
  
      delete global.tebakbendera[m.chat]
      return true
    }
  }
  
  handler.help = ["tebakbendera"]
  handler.tags = ["game"]
  handler.command = /^(tebakbendera|tbendera|whoflag|who)$/i
  handler.limit = false
  
  const __hmDefault = handler
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
