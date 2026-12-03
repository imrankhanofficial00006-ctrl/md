// cr: Abdul MD
// game/game-suitpvp-ans — ek file: metadata + code feature (gabungan se engine2/plugins/game/game-suitpvp-ans.js)
const __hm = require("../../lib/adapter/e2.js")
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.module("game/game-suitpvp-ans", async function () {
  const __dirname = __vdir, __filename = __vdir + '/game-suitpvp-ans.js'
  const __hmExports = {};
  /*
  ⌬┄┄┄┄┄┄┄┄┄┄┄┄┄⌬
   • Credits : Abdul MD
  ⌬┄┄┄┄┄┄┄┄┄┄┄┄┄⌬
  
  */
  
  let handler = m => m
  handler.before = async function (m) {
    this.suit = this.suit ? this.suit : {}
    if (db.data.users[m.sender].suit < 0) db.data.users[m.sender].suit = 0
    let room = Object.values(this.suit).find(room => room.id && room.status && [room.p, room.p2].includes(m.sender))
    if (room) {
      let win = ''
      let tie = false
      if (m.sender == room.p2 && /^(acc(ept)?|terima|gas|oke?|tolak|gamau|nanti|ga(k.)?bisa)/i.test(m.text) && m.isGroup && room.status == 'wait') {
        if (/^(tolak|gamau|nanti|ga(k.)?bisa)/i.test(m.text)) {
          this.reply(m.chat, `@${room.p2.split`@`[0]} rejected suit, suit cancelled`, m)
          delete this.suit[room.id]
          return !0
        }
        room.status = 'play'
        room.asal = m.chat
        clearTimeout(room.waktu)
        //delete room[room.id].waqt
        m.reply(`Suit ho chuka dikirimkan chat mein
 @${room.p.split`@`[0]} aur 
  @${room.p2.split`@`[0]}
 
 Meherbani kar ke chunein suit chat mein masing"
 click karein wa.me/${conn.user.jid.split`@`[0]}`, m.chat, {
          contextInfo: {
            mentionedJid: [room.p, room.p2]
          }
        })
  
       if (!room.pilih) this.reply(m.chat, room.p,`[S U I T  P V P]\n•Jeet gaye: ${room.poin} XP\n•Haar gaye: ${room.poin_lose} XP\nPlease Chunein\n_______________________________\n*[ SCISSORS ]*\n*[ STONE ]*\n*[ PAPER ]*`, m)
        if (!room.pilih2) this.reply(room.p2, `[S U I T  P V P]\n•Jeet gaye: ${room.poin} XP\n•Haar gaye: ${room.poin_lose} XP\nPlease Chunein\n_______________________________\n*[ SCISSORS ]*\n*[ STONE ]*\n*[ PAPER ]*`, m)
        room.waktu_milih = setTimeout(() => {
          if (!room.pilih && !room.pilih2) this.reply(m.chat, `Doosra Player nahi niat main,\nSuit cancelled`)
          else if (!room.pilih || !room.pilih2) {
            win = !room.pilih ? room.p2 : room.p
            this.reply(m.chat, `@${(room.pilih ? room.p2 : room.p).split`@`[0]} nahi select kar raha hai suit, game ended`, m)
            db.data.users[win == room.p ? room.p : room.p2].exp += room.poin
            db.data.users[win == room.p ? room.p2 : room.p].exp -= room.poin_lose
          }
          delete this.suit[room.id]
          return !0
        }, room.timeout)
      }
      let jwb = m.sender == room.p
      let jwb2 = m.sender == room.p2
      let g = /gunting/i
      let b = /batu/i
      let k = /kertas/i
      let reg = /^(gunting|batu|kertas)/i
      if (jwb && reg.test(m.text) && !room.pilih && !m.isGroup) {
        room.pilih = reg.exec(m.text.toLowerCase())[0]
        room.text = m.text
        m.reply(`Aap ho chuka select kar raha hai ${m.text} ${!room.pilih2 ? `\n\nWaiting Opponent select kar raha hai` : ''}`)
        if (!room.pilih2) this.reply(room.p2, '_Lawan ho chuka memilih_\nAbhi aap ki Turn hai', 0)
      }
      if (jwb2 && reg.test(m.text) && !room.pilih2 && !m.isGroup) {
        room.pilih2 = reg.exec(m.text.toLowerCase())[0]
        room.text2 = m.text
        m.reply(`Aap ho chuka select kar raha hai ${m.text} ${!room.pilih ? `\n\nWaiting Opponent select kar raha hai` : ''}`)
        if (!room.pilih) this.reply(room.p, '_Lawan ho chuka memilih_\nAbhi aap ki Turn hai', 0)
      }
      let stage = room.pilih
      let stage2 = room.pilih2
      if (room.pilih && room.pilih2) {
        clearTimeout(room.waktu_milih)
        if (b.test(stage) && g.test(stage2)) win = room.p
        else if (b.test(stage) && k.test(stage2)) win = room.p2
        else if (g.test(stage) && k.test(stage2)) win = room.p
        else if (g.test(stage) && b.test(stage2)) win = room.p2
        else if (k.test(stage) && b.test(stage2)) win = room.p
        else if (k.test(stage) && g.test(stage2)) win = room.p2
        else if (stage == stage2) tie = true
        this.reply(room.asal, `
  _*Nateeja Suit*_${tie ? '\nSERI' : ''}
  
  @${room.p.split`@`[0]} (${room.text}) ${tie ? '' : room.p == win ? ` Win \n+${room.poin}XP` : ` Lose \n-${room.poin_lose}XP`}
  @${room.p2.split`@`[0]} (${room.text2}) ${tie ? '' : room.p2 == win ? ` Win \n+${room.poin}XP` : ` Lose \n-${room.poin_lose}XP`}
  `.trim(), m, { contextInfo: { mentionedJid: [room.p, room.p2] } })
        if (!tie) {
          db.data.users[win == room.p ? room.p : room.p2].exp += room.poin
          db.data.users[win == room.p ? room.p2 : room.p].exp += room.poin_lose
          db.data.users[win == room.p ? room.p : room.p2].win += 1
          db.data.users[win == room.p ? room.p2 : room.p].win += 0
        }
        delete this.suit[room.id]
      }
    }
    return !0
  }
  handler.exp = 0
  const __hmDefault = handler
  
  function random(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
  }
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
