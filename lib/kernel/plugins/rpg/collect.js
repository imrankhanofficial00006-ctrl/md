// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
    let __timers = (new Date - global.kdb.data.users[m.sender].lastclaim)
    let _timers = (43200000 - __timers)
    let timers = clockString(_timers)
    let user = global.kdb.data.users[m.sender]
    if (new Date - global.kdb.data.users[m.sender].lastclaim > 43200000) {
        conn.reply(m.chat, `Aap ho chuka mengclaim aur hasil kar raha hai *${toRupiah(1000)} Paise* ${global.krpg.emoticon("money")} aur *1 Potion* ${global.krpg.emoticon("potion")}`, m)
        user.money += 1000
        user.potion += 1
        user.lastclaim = new Date * 1
    } else conn.reply(m.chat, `meherbani kar ke intezar karein *${timers}* dobara ke liye sakta hai mengclaim dobara`, m)
}
handler.help = ['collect']
handler.tags = ['rpg']
handler.command = /^(collect)$/i

handler.register = true
handler.group = true
handler.rpg = true
export default adapt(handler, { category: 'rpg' })
function clockString(ms) {
  let h = Math.floor(ms / 3600000)
  let m = Math.floor(ms / 60000) % 60
  let s = Math.floor(ms / 1000) % 60
  console.log({ms,h,m,s})
  return [h, m, s].map(v => v.toString().padStart(2, 0) ).join(':')
}

const toRupiah = number => parseInt(number).toLocaleString().replace(/,/gi, ".")
