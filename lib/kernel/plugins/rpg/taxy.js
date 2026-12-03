// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
    let user = global.kdb.data.users[m.sender]
    let __timers = (new Date - user.lastmisi)
    let _timers = (3600000 - __timers)
    let order = isNaN(user.taxy) ? user.taxy = 0 : user.taxy
    let timers = clockString(_timers)
    let name = conn.getName(m.sender)
    let id = m.sender
    let kerja = 'taxy'
    conn.misi = conn.misi ? conn.misi: {}
    if (id in conn.misi) return conn.reply(m.chat, `Complete karein Mission ${conn.misi[id][0]} pehle`, m)
    if (new Date - user.lastmisi > 3600000) {
        let randomaku1 = Math.floor(Math.random() * 1000000)
        let randomaku2 = Math.floor(Math.random() * 10000)

        var hsl = `
*—[ Nateeja Taxy ${name} ]—*
➕ 💹 Paise = [ ${toRupiah(randomaku1)} ]
➕ Exp = [ ${toRupiah(randomaku2)} ]
➕ 😍 Order Khatam = +1
➕ 📥Total Order Pehle wala : ${toRupiah(order)}
`.trim()

        user.money += randomaku1
        user.exp += randomaku2
        user.taxy += 1

        setTimeout(() => {
            m.reply('🔍 Talash kar raha Customer.....')
        }, 0)

        conn.misi[id] = [
            kerja,
            setTimeout(() => {
                delete conn.misi[id]
            }, 27000)
        ]

        setTimeout(() => {
            m.reply(hsl)
        }, 27000)

        user.lastmisi = new Date * 1
    } else m.reply(`Meherbani kar ke waiting dauran ${timers}, ke liye sakta hai ${kerja} wapas`)
}
handler.help = ['taxy']
handler.tags = ['rpg']
handler.command = /^(taxy)$/i
handler.register = true
handler.group = true
handler.rpg = true
handler.energy = 5
export default adapt(handler, { category: 'rpg' })
function clockString(ms) {
    let h = Math.floor(ms / 3600000)
    let m = Math.floor(ms / 60000) % 60
    let s = Math.floor(ms / 1000) % 60
    return [h, m, s].map(v => v.toString().padStart(2, 0)).join(':')
}

const toRupiah = number => parseInt(number).toLocaleString().replace(/,/gi, ".")
