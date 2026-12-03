// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { args }) => {
    let user = global.kdb.data.users[m.sender]
    let e = global.krpg.emoticon

    let item = (args[0] || '').toLowerCase()
    let jumlah = parseInt(args[1]) || 1

    let harga = {
        trash: 50,

        ikan: 1500,
        lele: 2000,
        nila: 2000,
        bawal: 2500,
        udang: 3000,
        kepiting: 3500,
        paus: 10000,

        ayam: 5000,
        kambing: 8000,
        sapi: 12000,
        babi: 10000,
        banteng: 15000,

        diamond: 9000,
        emerald: 7000
    }

    if (!item) {
        throw `
*${(global.namebot || 'BOT').toUpperCase()} RPG Bechein* ❀

📦 Item jo sakta hai sold

🗑 Trash
🐟 Fish / Lele / Nila / Bawal
🦐 Shrimp
🦀 Crab
🐋 Whale

🐓 Chicken
🐐 Goat
🐄 Cow
🐖 Pig
🐃 Banteng

💎 Diamond
❇️ Emerald

Misaal:
.bechein Fish 5
.bechein Chicken 2
.bechein diamond
`
    }

    if (!(item in harga)) throw `Item nahi sakta hai sold`

    if (user[item] < jumlah) throw `Item nahi sirf`

    let total = harga[item] * jumlah

    user[item] -= jumlah
    user.money += total

    m.reply(`
❀ *Kamyab SELLING* ❀

Item : ${item}
Amount : ${jumlah}

${e('money')} +${total}
`.trim())
}

handler.help = ['rpg-sell']
handler.tags = ['rpg']
handler.command = ['rpg-sell']
handler.group = true

export default adapt(handler, { category: 'rpg' })
