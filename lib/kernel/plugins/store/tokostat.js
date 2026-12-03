// cr: Abdul MD
import { storeReply, gwReady, gwDown, merchantDB, ACTIVE, quick, sendBtn, storeDB } from '../../lib/store/merchant.js'
import { listRentals } from '../../lib/core/data.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { homeBtn } from '../../lib/store/toko.js'

// ===== .tokostat (owner) — summary otomatisasi tamam Shop =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const d = storeDB()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    autoSeed()
    const products = Object.values(d.products)
    const isAuto = (pr) => Array.isArray(pr.stock) || !!pr.deliver || !!pr.file || !!pr.url
    const manual = products.filter(pr => !isAuto(pr))
    const empty = products.filter(pr => Array.isArray(pr.stock) && !pr.stock.length)
    const sewaOrders = Object.values(global.kdb?.sewa?.orders || {})
    const donasi = Object.values(merchantDB().donations)
    const waiting = [
        ...Object.values(d.orders).filter(o => ACTIVE.has(o.status)),
        ...sewaOrders.filter(o => ACTIVE.has(o.status)),
        ...donasi.filter(o => ACTIVE.has(o.status))
    ].length
    const rentals = listRentals()
    const rentalOn = rentals.filter(r => r.until === null || r.until > Date.now()).length
    const plans = Array.isArray(global.sewaPlans) ? global.sewaPlans.length : 0
    return send({
        text:
            `📈 *STATUS SHOP*\n\n` +
            `Gateway GoBiz : ${gwReady() ? (gwDown() ? '⚠️ error, temporary use karein mode manual (QRIS statis)' : '✅ Ready, Pay karein & send karein automatic') : '➖ abhi fill nahi hua, use karein mode manual (QRIS statis + proof)'}\n` +
            `Product : ${products.length} (automatic ${products.length - manual.length}, manual ${manual.length})\n` +
            `Rent bot : ${plans} paket, ${rentalOn} group on\n` +
            `🍥 Donate : ${donasi.filter(x => x.status === 'done').length} dakhil hon\n` +
            `⏳ Waiting Pay karein : ${waiting}\n` +
            (empty.length ? `\n⚠️ Stock khatam: ${empty.map(pr => pr.code).join(', ')} (fill karein ke sath ${p}addstok)` : '') +
            (manual.length ? `\n Abhi nahi automatic: ${manual.slice(0, 8).map(pr => pr.code).join(', ')}${manual.length > 8 ? ', ...' : ''}\n Set karein ke sath ${p}setkirim code|link` : '\n Tamam Product ho chuka automatic.'),
        buttons: [quick('🩺 Check karein Gateway', `${p}merchantcek`), quick('📊 Omset', `${p}omset`), homeBtn(p)]
    })
}

handler.command = ['tokostat']
handler.tags = ['store']
handler.help = ['tokostat']
handler.owner = true

export default handler
