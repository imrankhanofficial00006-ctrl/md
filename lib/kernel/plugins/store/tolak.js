// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import { storeReply, sendBtn, quick } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { getDB, STATUS, normId, expireOrders } from '../../lib/store/shop.js'

// ===== .tolak <id> [Reason] =====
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
    const [idRaw, ...why] = body.split(/\s+/)
    const id = normId(idRaw)
    const order = id && d.orders[id]
    if (!order) return reply(`Format: ${p}reject karein <id> [Reason] misaal: ${p}reject karein INV-0001 nominal nahi ke mutabiq`)
    if (!['pending', 'waiting', 'expired'].includes(order.status)) return reply(`${id} berstatus ${STATUS[order.status]}, nahi sakta hai rejected.`)
    order.status = 'rejected'
    order.reason = why.join(' ').trim()
    saveDB(global.kdb)
    await sendBtn(sock, order.buyer, {
        text: `❌ *ORDER REJECTED*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n${order.reason ? `📝 Reason: ${order.reason}\n` : ''}\nAgar mehsoos kar raha hai ho chuka paying, Owner se rabta karein ke sath menyertakan proof Pay karein.`,
        buttons: [katalogBtn, riwayatBtn]
    })
    return btn(`❌ ${id} rejected aur Buyer diya gaya pata hai.`, [quick('📦 Order', S('Order')), quick('📊 Rekap', S('rekap'))])
}

handler.command = ['tolak']
handler.tags = ['store']
handler.help = ['tolak']
handler.owner = true

export default handler
