// cr: Abdul MD
// game/suitpvp — ek file: metadata + code feature (gabungan se engine3/plugins/game/suitpvp.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "suitpvp",
  "command": [
    "suitpvp",
    "janken"
  ],
  "category": "game",
  "desc": "Main suit (Stone Scissors Paper) ke sath player doosra",
  "usage": ".suit @tag",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/suitpvp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/suitpvp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'suitpvp',
      alias: ['suit', 'rps', 'janken'],
      category: 'game',
      description: 'Main suit (Stone Scissors Paper) ke sath player doosra',
      usage: '.suit @tag',
      example: '.suit @628xxx',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  if (!global.suitGames) global.suitGames = {}
  
  const TIMEOUT = 90000
  const WIN_REWARD = 1000
  
  const EMOJI = {
      batu: '✊',
      gunting: '✌️',
      kertas: '✋'
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      
      const existingRoom = Object.values(global.suitGames).find(
          room => [room.p, room.p2].includes(m.sender)
      )
      
      if (existingRoom) {
          return m.reply(
              `❌ Aap abhi bhi mein game suit!\n\n` +
              `> Complete karein game aap pehle.`
          )
      }
      
      let target = null
      if (m.quoted) {
          target = m.quoted.sender
      } else if (m.mentionedJid?.[0]) {
          target = m.mentionedJid[0]
      }
      
      if (!target) {
          return m.reply(
              `✊✌️✋ *sᴜɪᴛ ᴘᴠᴘ*\n\n` +
              `> Tag shakhs jo chahte hain aap tantang!\n\n` +
              `*Contoh:*\n` +
              `> \`.suit @628xxx\``
          )
      }
      
      if (target === m.sender) {
          return m.reply('❌ Nahi sakta hai menantang diri khud!')
      }
      
      const targetInGame = Object.values(global.suitGames).find(
          room => [room.p, room.p2].includes(target)
      )
      
      if (targetInGame) {
          return m.reply('❌ Shakhs wo ho raha playing suit ke sath shakhs doosra!')
      }
      
      const roomId = 'suit_' + Date.now()
      
      global.suitGames[roomId] = {
          id: roomId,
          chat: m.chat,
          p: m.sender,
          p2: target,
          status: 'waiting',
          pilih: null,
          pilih2: null,
          createdAt: Date.now(),
          timeout: setTimeout(() => {
              if (global.suitGames[roomId]) {
                  sock.sendMessage(m.chat, {
                      text: `⏱️ *TIMEOUT!*\n\n@${target.split('@')[0]} nahi merespon!\nSuit cancelled.`,
                      mentions: [target]
                  })
                  delete global.suitGames[roomId]
              }
          }, TIMEOUT)
      }
      
      await m.react('✊')
      await m.reply(`Aap menantang @${target.split('@')[0]} ke liye adu suit\n\n` +
              `╭┈┈⬡「 💬 *ʀᴇsᴘᴏɴ* 」\n` +
              `┃ ✅ Type karein *accept* / *gas* / *ok*\n` +
              `┃ ❌ Type karein *reject karein* / *gabisa*\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `Waqt: 90 second`, {  mentions: [target]})
  }
  
  async function answerHandler(m, sock) {
      if (!m.body) return false
      
      const text = m.body.trim().toLowerCase()
      const db = getDatabase()
      
      let room = null
      let roomId = null
      
      for (const [id, r] of Object.entries(global.suitGames)) {
          if (r.chat === m.chat && [r.p, r.p2].includes(m.sender)) {
              room = r
              roomId = id
              break
          }
          if (!m.isGroup && [r.p, r.p2].includes(m.sender)) {
              room = r
              roomId = id
              break
          }
      }
      
      if (!room) return false
      
      if (room.status === 'waiting' && m.sender === room.p2 && m.chat === room.chat) {
          if (/^(acc(ept)?|terima|gas|oke?|ok|iya|yoi)$/i.test(text)) {
              clearTimeout(room.timeout)
              room.status = 'playing'
              
              await m.react('🎮')
              
              await m.reply(`✊✌️✋ *sᴜɪᴛ ᴅɪᴍᴜʟᴀɪ!*\n\n` +
                      `@${room.p.split('@')[0]} vs @${room.p2.split('@')[0]}\n\n` +
                      `> 📩 Check karein *Private Chat* ke liye select kar raha hai!\n` +
                      `> ⏱️ Timeout: 90 second`, {  mentions: [room.p, room.p2]})
              
              const pmMessage = `✊✌️✋ *sᴜɪᴛ - ᴘɪʟɪʜ ᴊᴀᴡᴀʙᴀɴ*\n\n` +
                  `Type karein ghalat ek:\n\n` +
                  `┃ ✊ *Stone*\n` +
                  `┃ ✌️ *Scissors*\n` +
                  `┃ ✋ *Paper*\n\n` +
                  `*TIP: Paigham ko reply karein ye ke sath pilihanmu!*\n` +
                  `Misaal: *Stone*`
              
              try {
                  await sock.sendMessage(room.p, { text: pmMessage })
              } catch (e) {
                  console.log('[Suit] Nakaam to PM player 1:', e.message)
              }
              
              try {
                  await sock.sendMessage(room.p2, { text: pmMessage })
              } catch (e) {
                  console.log('[Suit] Nakaam to PM player 2:', e.message)
              }
              
              room.timeout = setTimeout(async () => {
                  if (global.suitGames[roomId]) {
                      if (!room.pilih && !room.pilih2) {
                          await sock.sendMessage(room.chat, { 
                              text: '⏱️ Doosra Player nahi select kar raha hai, suit cancelled!' 
                          })
                      } else if (!room.pilih || !room.pilih2) {
                          const afk = !room.pilih ? room.p : room.p2
                          const winner = !room.pilih ? room.p2 : room.p
                          
                          db.updateKoin(winner, WIN_REWARD)
                          
                          await sock.sendMessage(room.chat, {
                              text: `⏱️ *TIMEOUT!*\n\n` +
                                  `@${afk.split('@')[0]} nahi select kar raha hai!\n` +
                                  `@${winner.split('@')[0]} jeet gaye! +Rp ${WIN_REWARD.toLocaleString()}`,
                              mentions: [afk, winner]
                          })
                      }
                      delete global.suitGames[roomId]
                  }
              }, TIMEOUT)
              
              return true
          }
          
          if (/^(tolak|gamau|nanti|ga(k.)?bisa|no|tidak)$/i.test(text)) {
              clearTimeout(room.timeout)
              
              await sock.sendMessage(room.chat, {
                  text: `❌ @${room.p2.split('@')[0]} rejected challenge!\nSuit cancelled.`,
                  mentions: [room.p2]
              })
              
              delete global.suitGames[roomId]
              return true
          }
      }
      
      if (room.status === 'playing' && !m.isGroup) {
          const choices = /^(batu|gunting|kertas)$/i
          
          if (!choices.test(text)) return false
          
          const choice = text.toLowerCase()
          
          if (m.sender === room.p && !room.pilih) {
              room.pilih = choice
              await m.reply(`✅ Aap select kar raha hai *${choice}* ${EMOJI[choice]}\n\n> Waiting Opponent...`)
              
              if (!room.pilih2) {
                  await sock.sendMessage(room.chat, {
                      text: `🕕 @${room.p.split('@')[0]} ho chuka select kar raha hai!\n> Waiting @${room.p2.split('@')[0]}...`,
                      mentions: [room.p, room.p2]
                  })
              }
          }
          
          if (m.sender === room.p2 && !room.pilih2) {
              room.pilih2 = choice
              await m.reply(`✅ Aap select kar raha hai *${choice}* ${EMOJI[choice]}\n\n> Waiting Opponent...`)
              
              if (!room.pilih) {
                  await sock.sendMessage(room.chat, {
                      text: `🕕 @${room.p2.split('@')[0]} ho chuka select kar raha hai!\n> Waiting @${room.p.split('@')[0]}...`,
                      mentions: [room.p, room.p2]
                  })
              }
          }
          
          if (room.pilih && room.pilih2) {
              clearTimeout(room.timeout)
              
              let winner = null
              let tie = false
              
              if (room.pilih === room.pilih2) {
                  tie = true
              } else if (
                  (room.pilih === 'batu' && room.pilih2 === 'gunting') ||
                  (room.pilih === 'gunting' && room.pilih2 === 'kertas') ||
                  (room.pilih === 'kertas' && room.pilih2 === 'batu')
              ) {
                  winner = room.p
              } else {
                  winner = room.p2
              }
              
              let resultTxt = `✊✌️✋ *ʜᴀsɪʟ sᴜɪᴛ*\n\n`
              resultTxt += `@${room.p.split('@')[0]} ${EMOJI[room.pilih]} ${room.pilih}\n`
              resultTxt += `@${room.p2.split('@')[0]} ${EMOJI[room.pilih2]} ${room.pilih2}\n\n`
              
              if (tie) {
                  resultTxt += `🤝 *SERI!*`
              } else {
                  db.updateKoin(winner, WIN_REWARD)
                  
                  resultTxt += `🏆 @${winner.split('@')[0]} jeet gaye!\n`
                  resultTxt += `> +Rp ${WIN_REWARD.toLocaleString()}`
              }
              
              await sock.sendMessage(room.chat, {
                  text: resultTxt,
                  mentions: [room.p, room.p2]
              }, { quoted: m })
              
              delete global.suitGames[roomId]
          }
          
          return true
      }
      
      return false
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "answerHandler", { enumerable: true, get: () => answerHandler });
  return __hmExports
})
