// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import config from '../../lib/rpg/bridge.js';
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const axios = require('axios')
const pluginConfig = {
    name: 'yen',
    alias: [],
    category: 'economy',
    description: 'Convert Eye paise Rupiah ke Yen Japan / sebaliknya',
    usage: '.yen <nominal> <idr/jpy>',
    example: '.yen 100000 idr\n.yen 5000 jpy',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

// API kurs (Free, no API key)
const API_URL = 'https://api.exchangerate-api.com/v4/latest/IDR'

async function getExchangeRate() {
    try {
        const response = await axios.get(API_URL, { timeout: 10000 })
        return response.data.rates.JPY
    } catch (err) {
        console.error('[Yen] Error get rate:', err.message)
        return null
    }
}

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(angka)
}

function formatYen(angka) {
    return new Intl.NumberFormat('ja-JP', {
        style: 'currency',
        currency: 'JPY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(angka)
}

async function handler(m, { sock }) {
    const args = m.args || []
    let nominal = parseFloat(args[0])
    const jenis = args[1]?.toLowerCase()

    if (!nominal || isNaN(nominal) || nominal <= 0) {
        return m.reply(
            `💴 *ᴋᴏɴᴠᴇʀꜱɪ ᴍᴀᴛᴀ ᴜᴀɴɢ ᴊᴇᴘᴀɴɢ* 💴\n\n` +
            `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
            `┃ ✦ *Method Istemal karein*\n` +
            `┃\n` +
            `┃   ${m.prefix}yen <nominal> <idr/jpy>\n` +
            `┃\n` +
            `┃ ✦ *Example*\n` +
            `┃\n` +
            `┃   ${m.prefix}yen 100000 idr\n` +
            `┃   ${m.prefix}yen 5000 jpy\n` +
            `┃\n` +
            `┃ ✦ *Details*\n` +
            `┃   idr / rp → Rupiah ke Yen\n` +
            `┃   jpy / yen → Yen ke Rupiah\n` +
            `┃\n` +
            `┃ *Abdul MD:* Chahte hain Convert paise Japan darling~?\n` +
            `╰━━━━━━━━━━━━━━━━━━━━━⬣`
        )
    }

    const isRupiah = jenis === 'rp' || jenis === 'idr'
    const isYen = jenis === 'jpy' || jenis === 'yen'

    if (!isRupiah && !isYen) {
        return m.reply(
            `❌ *ᴇʀʀᴏʀ*\n\n` +
            `> Type Eye paise ghalat hai darling~\n` +
            `> Istemal karein *idr* ya *jpy*\n\n` +
            `> Misaal: ${m.prefix}yen 100000 idr`
        )
    }

    m.react('💴')
    await m.reply(`⏳ *ᴍᴇɴɢʜɪᴛᴜɴɢ ᴋᴜʀꜱ...*\n\n *Abdul MD:* Thora intezar karein darling~ 🧮`)

    try {
        const kurs = await getExchangeRate()

        if (!kurs) {
            m.react('💔')
            return m.reply(
                `💔 *ᴇʀʀᴏʀ*\n\n` +
                `> Nakaam fetch kar raha hai kurs Yen waqt ye.\n` +
                `> Baad mein dobara koshish karein darling~ 🥺`
            )
        }

        let hasil
        let hasilFormatted
        let asal
        let tujuan

        if (isRupiah) {
            // Rupiah ke Yen
            hasil = nominal / kurs
            hasilFormatted = formatYen(hasil)
            asal = formatRupiah(nominal)
            tujuan = hasilFormatted
        } else {
            // Yen ke Rupiah
            hasil = nominal * kurs
            hasilFormatted = formatRupiah(hasil)
            asal = formatYen(nominal)
            tujuan = hasilFormatted
        }

        const tanggal = new Date().toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        })

        await m.reply(
            `💴 *ᴋᴏɴᴠᴇʀꜱɪ ᴍᴀᴛᴀ ᴜᴀɴɢ ᴊᴇᴘᴀɴɢ* 💴\n\n` +
            `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
            `┃ 💰 *ɴᴏᴍɪɴᴀʟ*:\n` +
            `┃    ${asal}\n` +
            `┃\n` +
            `┃ 💱 *ʜᴀꜱɪʟ ᴋᴏɴᴠᴇʀꜱɪ*:\n` +
            `┃    ${tujuan}\n` +
            `┃\n` +
            `┃ 📊 *ᴋᴜʀꜱ ꜱᴀᴀᴛ ɪɴɪ*:\n` +
            `┃    1 JPY = Rp ${kurs.toLocaleString('id-ID')}\n` +
            `┃\n` +
            `┃ 📅 *ᴛᴀɴɢɢᴀʟ*: ${tanggal}\n` +
            `┃\n` +
            `┃ 🗾 *Fact Japan:*\n` +
            `┃ Paise Coins Yen maujood hai jo berlubang! (¥5 & ¥50)\n` +
            `┃\n` +
            `┃ *Abdul MD:* Ye hasilnya darling~ 🇯🇵\n` +
            `╰━━━━━━━━━━━━━━━━━━━━━⬣`
        )

        m.react('✅')
    } catch (err) {
        console.error('[Yen] Error:', err)
        m.react('💔')
        return m.reply(
            `💔 *ᴇʀʀᴏʀ*\n\n` +
            `> ${err.message}\n\n` +
            `> Koshish karein dobara ya darling~ 🥺`
        )
    }
}

export default rpgPlugin(pluginConfig, handler, { tag: 'economy' });
