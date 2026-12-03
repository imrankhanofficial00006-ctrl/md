// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import { storeReply, sendBtn, quick } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { MIN_PRICE, getDB, rp, expireOrders } from '../../lib/store/shop.js'

// ===== .addproduk code|naam|qeemat|tafseel =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    // id Button = command Complete (har command ke paas hai file khud)
    const S = (sub, args = '') => `${p}${sub}${args ? ` ${args}` : ''}`
    const btn = (text, buttons, o = {}) => sendBtn(sock, m.chat, { text, buttons, ...o }, m)
    const katalogBtn = quick('🛍 Katalog', S('Product'))
    const riwayatBtn = quick('🧾 History', S('History'))
    const cut = (str, n) => (String(str).length > n ? `${String(str).slice(0, n - 1)}…` : String(str))
    autoSeed() // fill karein katalog example + terapkan global.storeProducts (config.js)
    const d = getDB()
    expireOrders()
    const [codeRaw, name, priceRaw, ...descParts] = body.split('|').map(s => s.trim())
    const code = String(codeRaw || '').toLowerCase()
    const price = Number(String(priceRaw || '').replace(/[.,\s]/g, ''))
    if (!/^[a-z0-9-]{1,12}$/.test(code) || !name || !Number.isInteger(price)) {
        return reply(`Format: ${p}addproduk code|naam|qeemat|tafseel\nMisaal: ${p}addproduk netflix|Netflix 1 Mahina|25000|Account sharing 1 Profile\n\nCode: Letter chota/number/-, Max 12 Character.`)
    }
    if (price < MIN_PRICE) return reply(`Qeemat Min ${rp(MIN_PRICE)}.`)
    if (d.products[code]) return reply(`Code "${code}" ho chuka istemal hota hai. Tabdeel karein produknya ke sath ${p}editproduk.`)
    d.products[code] = { code, name, price, desc: descParts.join('|').trim(), stock: null, createdAt: Date.now() }
    saveDB(global.kdb)
    return reply(`✅ Product shamil kiya gaya.\n\n🔖 ${code} — ${name}\n💰 ${rp(price)}\n\nFill karein Stock (opsional, ke liye pengiriman automatic):\n${p}addstok ${code} <item>`)
}

handler.command = ['addproduk']
handler.tags = ['store']
handler.help = ['addproduk']
handler.owner = true

export default handler
