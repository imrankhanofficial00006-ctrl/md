// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, command, args }) => {
    let user = global.kdb.data.users[m.sender]

    const shop = {
        potion: 50000,
        petfood: 25000,
        umpan: 10000,

        roti: 15000,
        steak: 500000,
        ayam_goreng: 30000,
        ribs: 250000,
        udang_goreng: 40000,
        bacon: 35000,

        apel: 5000,
        anggur: 7000,
        jeruk: 6000,
        mangga: 8000,
        pisang: 4000,

        bibitapel: 25000,
        bibitanggur: 30000,
        bibitjeruk: 25000,
        bibitmangga: 35000,
        bibitpisang: 20000,

        gandum: 5000,
        minyak: 10000,
        garam: 5000
    }

    const emoji = {
        potion: '🥤',
        petfood: '🍖',
        umpan: '🪱',

        roti: '🍞',
        steak: '🥩',
        ayam_goreng: '🍗',
        ribs: '🍖',
        udang_goreng: '🍤',
        bacon: '🥓',

        apel: '',
        anggur: '',
        jeruk: '',
        mangga: '',
        pisang: '',

        bibitapel: '🌱',
        bibitanggur: '🌱',
        bibitjeruk: '🌱',
        bibitmangga: '🌱',
        bibitpisang: '🌱',

        gandum: '🌾',
        minyak: '🫙',
        garam: '🧂'
    }

    const item = (args[0] || '').toLowerCase()
    const jumlah = Math.max(1, parseInt(args[1]) || 1)

    const caption = `
╭━━━〔 🏪 7 E L E V E N 〕━━━⬣

┃ 🥤 P E R L E N G K A P A N
┃ 🥤 Potion : Rp${shop.potion.toLocaleString('id-ID')}
┃ 🍖 Pet Food : Rp${shop.petfood.toLocaleString('id-ID')}
┃ 🪱 Bait : Rp${shop.umpan.toLocaleString('id-ID')}
┃
┃ 🍞 M A K A N A N
┃ 🍞 Bread : Rp${shop.roti.toLocaleString('id-ID')}
┃ 🥩 Steak : Rp${shop.steak.toLocaleString('id-ID')}
┃ 🍗 Fried Chicken : Rp${shop.ayam_goreng.toLocaleString('id-ID')}
┃ 🍖 Ribs : Rp${shop.ribs.toLocaleString('id-ID')}
┃ 🍤 Shrimp Fried : Rp${shop.udang_goreng.toLocaleString('id-ID')}
┃ 🥓 Bacon : Rp${shop.bacon.toLocaleString('id-ID')}
┃
┃ B U A H
┃ Apple : Rp${shop.apel.toLocaleString('id-ID')}
┃ Grape : Rp${shop.anggur.toLocaleString('id-ID')}
┃ Orange : Rp${shop.jeruk.toLocaleString('id-ID')}
┃ Mango : Rp${shop.mangga.toLocaleString('id-ID')}
┃ Banana : Rp${shop.pisang.toLocaleString('id-ID')}
┃
┃ 🌱 P E R K E B U N A N
┃ 🌱 Seedling Apple : Rp${shop.bibitapel.toLocaleString('id-ID')}
┃ 🌱 Seedling Grape : Rp${shop.bibitanggur.toLocaleString('id-ID')}
┃ 🌱 Seedling Orange : Rp${shop.bibitjeruk.toLocaleString('id-ID')}
┃ 🌱 Seedling Mango : Rp${shop.bibitmangga.toLocaleString('id-ID')}
┃ 🌱 Seedling Banana : Rp${shop.bibitpisang.toLocaleString('id-ID')}
┃
┃ 🌾 B A H A N
┃ 🌾 Gandum : Rp${shop.gandum.toLocaleString('id-ID')}
┃ 🫙 Minyak : Rp${shop.minyak.toLocaleString('id-ID')}
┃ 🧂 Salt : Rp${shop.garam.toLocaleString('id-ID')}
╰━━━━━━━━━━━━━━⬣

Misaal:
.buyfood Bread 5
.buyfood potion 2
.buyfood Apple 10
.buyfood bibitapel 3
`.trim()

    if (/^(foodshop|marketstall|7eleven)$/i.test(command)) {
        return m.reply(caption)
    }

    if (!item || !(item in shop)) {
        return m.reply(caption)
    }

    const total = shop[item] * jumlah

    if (user.money < total) {
        return m.reply(
            `❌ Paise aap nahi sirf!\n\n` +
            `💰 Paise: Rp${user.money.toLocaleString('id-ID')}\n` +
            `🛒 Total Belanja: Rp${total.toLocaleString('id-ID')}`
        )
    }

    user.money -= total
    user[item] += jumlah

    m.reply(
        `✅ Purchase Kamyab\n\n` +
        `${emoji[item]} Item : ${item.replace(/_/g, ' ')}\n` +
        `📦 Amount : ${jumlah}\n` +
        `💵 Qeemat : Rp${total.toLocaleString('id-ID')}`
    )
}

handler.help = ['marketplace 7eleven', 'marketplace foodshop', 'marketplace marketstall', 'marketplace buyfood <item> <jumlah>']

handler.tags = ['rpg']
handler.command = ['marketplace', '7eleven', 'foodshop', 'marketstall', 'buyfood']
handler.as = '7eleven'
handler.rpg = true

export default adapt(handler, { category: 'rpg' })
