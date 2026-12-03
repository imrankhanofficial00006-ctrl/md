// cr: Abdul MD
import { storeReply, cfg, gwReady, gateway, scrub, allocTotal, rp, quick, sendBtn } from '../../lib/store/merchant.js'
import { homeBtn, MIN_PRICE } from '../../lib/store/order.js'

const MAX_AMOUNT = 10_000_000

// "15000", "15.000", "15k", "15rb" -> 15000
function parseNominal(raw) {
    const s = String(raw || '').toLowerCase().replace(/rp\.?/g, '').trim()
    const mm = s.match(/^(\d+(?:[.,]\d+)*)\s*(k|rb|ribu|jt|juta)?$/)
    if (!mm) return NaN
    let num = mm[1]
    const mult = { k: 1e3, rb: 1e3, ribu: 1e3, jt: 1e6, juta: 1e6 }[mm[2]]
    if (mult) return Math.round(parseFloat(num.replace(',', '.')) * mult)
    return parseInt(num.replace(/[.,]/g, ''), 10)
}

// ===== .qrcard nominal [note] (owner) =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
    if (!gwReady()) return reply('Gateway abhi nahi dikonfigurasi. Fill karein global.merchantGw (url & token) mein config.js.')

    const [first, ...rest] = body.split(/\s+/)
    const price = parseNominal(first)
    const note = rest.join(' ').replace(/\s+/g, ' ').trim().slice(0, 30)
    if (!Number.isFinite(price)) return reply(`Format: ${p}qrcard nominal [note]\nMisaal: ${p}qrcard 25000 Bill Budi\nNominal ijazat 25000, 25.000, ya 25k.`)
    if (price < MIN_PRICE) return reply(`Nominal Min ${rp(MIN_PRICE)}.`)
    if (price > MAX_AMOUNT) return reply(`Nominal Max ${rp(MAX_AMOUNT)}.`)

    // hindari nominal jo sama exact ke sath order jo ho raha waiting Pay karein (sakta hai ghalat melunasi order wo)
    const a = allocTotal(price)
    if (!a) return reply('Sab nominal unique ho raha used order doosra. Koshish karein dobara thora.')

    try {
        const { ok, httpStatus, data } = await gateway('/api/gopay/qr-image', {
            query: { amount: a.total, title: c.storeName, ref: note || undefined, format: 'json' }
        })
        if (httpStatus === 401) return reply('❌ Token rejected gateway (401). Samakan token mein config.js ke sath INTERNAL_TOKEN mein Vercel.')
        if (!ok || !data.base64) return reply(`❌ Nakaam bana raha QR: ${scrub(data?.error || `HTTP ${httpStatus}`)}`)

        const image = Buffer.from(data.base64, 'base64')
        const caption =
            `💳 *CARD QRIS*\n\n` +
            `Nominal: *${rp(a.total)}*\n` +
            (a.unique ? `_Ditambah ${rp(a.unique)} taake nahi bentrok ke sath order jo ho raha waiting Pay karein._\n` : '') +
            (note ? `Note: ${note}\n` : '') +
            `\nTasveer bhejein ye ke pembayar. QR nahi Expired, lekin nahi Connected ke order, toh nahi maujood hai confirm automatic ke pembayar. ` +
            `Waise paid, aap sakta hai Notification *Paise Dakhil hon*.`
        const sent = await send({ image, text: caption, buttons: [quick('🧾 Transaction', `${p}Transaction 30`), homeBtn(p)] })
        if (!sent) return reply('❌ Tasveer QR nakaam Sent. Koshish karein dobara.')
    } catch (e) {
        if (e.httpStatus === 404 || e.noJson) return reply('⚠️ Gateway abhi nahi ke paas hai endpoint /api/gopay/qr-image. Deploy repeat gateway ke sath file Latest.')
        return reply(`❌ Gateway nahi sakta hai contacted:\n${scrub(e?.message || e)}`)
    }
}

handler.command = ['qrcard']
handler.tags = ['store']
handler.help = ['qrcard']

export default handler
