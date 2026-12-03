// cr: Abdul MD
import { storeReply, sendBtn, quick, pick, row } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { getDB, rp, tagOf, ACTIVE, STATUS, ago, expireOrders } from '../../lib/store/shop.js'

// ===== .pesanan (owner) =====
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
    const list = Object.values(d.orders).filter(o => ACTIVE.has(o.status)).sort((a, b) => (a.status === 'waiting' ? -1 : 1) - (b.status === 'waiting' ? -1 : 1) || a.createdAt - b.createdAt)
    if (!list.length) return btn('Maujood nahi hai Order jo waiting.', [quick('📊 Rekap', S('rekap')), katalogBtn])
    const lines = list.map(o => `🧾 *${o.id}* — ${o.name}\n   ${rp(o.total)}  |  ${STATUS[o.status]}  |  @${tagOf(o.buyer)}  |  ${ago(o.createdAt)}`)
    const orderRows = list.slice(0, 10).map(o => (sub) => row(cut(`${o.id} • ${o.name}`, 24), S(sub, o.id), cut(`${rp(o.total)} • ${STATUS[o.status]}`, 72)))
    return btn(
        `*Order on (${list.length})*\n\n${lines.join('\n\n')}\n\nSelect karein Order ke zariye Button neeche.` +
        (list.length > 10 ? `\n_Tombol show kar raha hai 10 pehla. Baqi: ${S('acc', '<id>')}_` : ''),
        [
            pick('✅ ACC Order', [{ title: 'Setujui Order', rows: orderRows.map(f => f('acc')) }]),
            pick('❌ Reject karein Order', [{ title: 'Reject karein Order', rows: orderRows.map(f => f('reject karein')) }]),
            quick('📊 Rekap', S('rekap')),
            katalogBtn
        ],
        { mentions: list.map(o => o.buyer) }
    )
}

handler.command = ['pesanan']
handler.tags = ['store']
handler.help = ['pesanan']
handler.owner = true

export default handler
