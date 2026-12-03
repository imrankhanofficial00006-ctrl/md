// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
    let user = global.kdb.data.users[m.sender]

    if (!user.lastmisi) user.lastmisi = 0
    if (!user.bunuh) user.bunuh = 0
    if (!user.warn) user.warn = 0
    if (!user.exp) user.exp = 0
    if (!user.money) user.money = 0

    const cooldown = 3600000
    const now = Date.now()
    const sisa = cooldown - (now - user.lastmisi)

    conn.misi = conn.misi || {}

    if (m.sender in conn.misi)
        return m.reply('Abhi bhi maujood hai Mission jo abhi nahi khatam.')

    if (sisa > 0)
        return m.reply(`Intezar karein ${clockString(sisa)} dobara.`)

    conn.misi[m.sender] = true
    m.reply('🔍 Talash kar raha target...')

    setTimeout(() => {
        let uang = Math.floor(Math.random() * 10) * 100000
        let exp = Math.floor(Math.random() * 10) * 1000

        user.money += uang
        user.exp += exp
        user.bunuh += 1
        user.warn += 1
        user.lastmisi = Date.now()

        delete conn.misi[m.sender]

        m.reply(`Kamyab!\nMoney: Rp${toRupiah(uang)}\nExp: ${toRupiah(exp)}`)
    }, 27000)
}

handler.help = ['hitman']
handler.tags = ['rpg']
handler.command = ['hitman']
handler.register = true
handler.rpg = true
handler.limit = true

export default adapt(handler, { category: 'rpg' })
function clockString(ms) {
    let h = Math.floor(ms / 3600000)
    let m = Math.floor(ms / 60000) % 60
    let s = Math.floor(ms / 1000) % 60
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
}

const toRupiah = n => parseInt(n).toLocaleString().replace(/,/g, ".")
