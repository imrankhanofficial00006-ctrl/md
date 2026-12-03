// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import { storeReply, sendBtn, quick, pick, row, notifyOwners } from '../../lib/store/merchant.js'
import { toPN } from '../../lib/engine/plugins.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { LATE_PROOF_HOURS, QRIS, getDB, rp, tagOf, ACTIVE, expireOrders, isImage } from '../../lib/store/shop.js'

// ===== .bukti (Photo proof Pay karein) =====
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
    const buyer = await toPN(sock, m.sender)
    const mine = Object.values(d.orders).filter(o => o.buyer === buyer).sort((a, b) => b.createdAt - a.createdAt)
    const order = mine.find(o => ACTIVE.has(o.status)) ||
        mine.find(o => o.status === 'expired' && Date.now() - o.createdAt < LATE_PROOF_HOURS * 3_600_000)
    if (!order) return reply(`Aap abhi nahi ke paas hai order on. Paigham pehle ke sath ${p}khareedein <kode>.`)
    if (order.gw && order.status === 'pending') {
        return reply(`Order *${order.id}* paid ke zariye QRIS automatic, zaroorat nahi bhejein proof.\nKe baad aap paying, Product bheja gaya khud. Check karein status: ${p}cekorder`)
    }

    const source = isImage(m) ? m : (isImage(m.quoted) ? m.quoted : null)
    if (!source) return btn(`Bhejein *Photo* proof Pay karein ke sath caption *${p}proof*, ya reply karein Photo proof ke sath *${p}bukti*.`, [quick('🚫 Cancel karein Order', S('batalorder')), riwayatBtn])
    const buf = await source.download().catch(() => null)
    if (!buf?.length) return reply('Nakaam download kar raha fotonya. Koshish karein bhejein repeat.')

    const wasExpired = order.status === 'expired'
    const caption =
        `📥 *PROOF PAY KAREIN*${wasExpired ? ' _(order sempat Expired, check karein mutasi!)_' : ''}\n\n` +
        `🧾 ${order.id}\n🛍️ ${order.name}\n💳 Total: ${rp(order.total)}\n👤 @${tagOf(buyer)}\n\n` +
        `Chunein tindakan ke zariye Button neeche.`
    const reasons = ['Nominal tidak sesuai', 'Proof valid nahi hai', 'Pembayaran belum masuk']
    const sent = await notifyOwners({
        image: buf,
        text: caption,
        mentions: [buyer],
        buttons: [
            quick('✅ ACC', S('acc', order.id)),
            quick('❌ Reject karein', S('reject karein', order.id)),
            pick('📝 Reject karein + Reason', [{ title: 'Reason penolakan', rows: reasons.map(r => row(r, S('reject karein', `${order.id} ${r.toLowerCase()}`))) }])
        ]
    })
    if (!sent.some(r => r.status === 'fulfilled' && r.value)) return reply('Nakaam meneruskan proof Owner ko. Owner se rabta karein seedha ya.')

    order.status = 'waiting'
    order.proofAt = Date.now()
    saveDB(global.kdb)
    return btn(`✅ Proof ke liye *${order.id}* ho chuka diteruskan Owner ko.\nWait karein confirm ya, Product hoga bheja gaya chat mein Private aap. 🙏`, [riwayatBtn, katalogBtn])
}

handler.command = ['bukti']
handler.tags = ['store']
handler.help = ['bukti']

export default handler
