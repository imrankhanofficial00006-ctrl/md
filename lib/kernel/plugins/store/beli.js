// cr: Abdul MD
import { storeReply, sendBtn, quick } from '../../lib/store/merchant.js'
import { toPN } from '../../lib/engine/plugins.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { getDB, ACTIVE, STATUS, expireOrders, available, startStoreOrder } from '../../lib/store/shop.js'

// ===== .khareedein code =====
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
    const pr = d.products[body.toLowerCase()]
    if (!body) return reply(`Format: ${p}khareedein <kode>\nDekhein list: ${p}Product`)
    if (!pr) return reply(`Product "${body}" nahi mila. Type karein ${p}Product ke liye dekh raha hai list.`)
    if (available(pr) <= 0) return btn(`Sorry, *${pr.name}* ho raha khatam.`, [katalogBtn])

    const buyer = await toPN(sock, m.sender)
    const running = Object.values(d.orders).find(o => o.buyer === buyer && ACTIVE.has(o.status))
    if (running) {
        return btn(
            `Aap abhi bhi ke paas hai order *${running.id}* (${STATUS[running.status]}).\n${running.status === 'pending' ? 'Pay karein pehle ya cancel karein ordernya.' : 'Wait karein confirm owner ya.'}`,
            running.status === 'pending' ? [quick('🚫 Cancel karein Order', S('batalorder')), quick('📸 Method Send karein Proof', S('proof'))] : [riwayatBtn, katalogBtn]
        )
    }

    // QRIS GoPay automatic (global.merchantGw) agar Ready; agar khali / url / token error → automatic QRIS statis + proof manual.
    return startStoreOrder({ sock, m, pr, buyer, p, isOwner })
}

handler.command = ['beli']
handler.tags = ['store']
handler.help = ['beli']

export default handler
