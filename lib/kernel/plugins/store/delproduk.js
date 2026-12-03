// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import { storeReply, sendBtn, quick } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { getDB, expireOrders, activeOrdersOf } from '../../lib/store/shop.js'

// ===== .delproduk code =====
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
    const code = body.toLowerCase()
    if (!d.products[code]) return reply(`Product "${body}" nahi mila.`)
    if (activeOrdersOf(code).length) return reply('Abhi bhi maujood hai order on ke liye Product ye. Complete karein pehle ke zariye .pesanan.')
    delete d.products[code]
    saveDB(global.kdb)
    return reply(`🗑️ Product ${code} delete kiya gaya.`)
}

handler.command = ['delproduk']
handler.tags = ['store']
handler.help = ['delproduk']
handler.owner = true

export default handler
