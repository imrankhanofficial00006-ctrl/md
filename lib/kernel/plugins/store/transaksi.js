// cr: Abdul MD
import { storeReply, gwReady, gateway, scrub, rp, quick, sendBtn } from '../../lib/store/merchant.js'
import { homeBtn } from '../../lib/store/order.js'

const SETTLED = new Set(['SETTLEMENT', 'CAPTURE'])
const stamp = (iso) => new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

// ===== .transaksi [minute] (owner) =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
    if (!gwReady()) return reply('Gateway abhi nahi dikonfigurasi. Fill karein global.merchantGw (url & token) mein config.js.')

    const minutes = Math.min(1440, Math.max(1, parseInt(body, 10) || 180))
    try {
        const { ok, httpStatus, data } = await gateway('/api/gopay/transactions', { query: { minutes, size: 50 } })
        if (httpStatus === 401) return reply('❌ Token rejected gateway (401). Samakan token mein config.js ke sath INTERNAL_TOKEN mein Vercel.')
        if (!ok || !Array.isArray(data.transactions)) return reply(`❌ Nakaam fetch kar raha hai Transaction: ${scrub(data?.error || `HTTP ${httpStatus}`)}`)

        const txs = data.transactions
            .filter(t => t.time && Number.isFinite(Number(t.amount)))
            .sort((a, b) => new Date(b.time) - new Date(a.time))
        const settled = txs.filter(t => !t.status || SETTLED.has(String(t.status).toUpperCase()))
        const label = minutes % 60 === 0 ? `${minutes / 60} jam` : `${minutes} minute`
        const shown = txs.slice(0, 15).map(t => {
            const isIn = !t.status || SETTLED.has(String(t.status).toUpperCase())
            return `${isIn ? '💰' : '↩️'} ${rp(t.amount)}  •  ${stamp(t.time)}${t.payment_type ? `  •  ${t.payment_type}` : ''}${isIn ? '' : `  (${String(t.status).toLowerCase()})`}`
        })

        const textOut = txs.length
            ? `🧾 *TRANSACTION ${label.toUpperCase()} TERAKHIR*\n\n${shown.join('\n')}` +
              (txs.length > shown.length ? `\n… aur ${txs.length - shown.length} baqi` : '') +
              `\n\n*Total dakhil hon:* ${settled.length} trx • ${rp(settled.reduce((s, t) => s + Number(t.amount), 0))}`
            : `Abhi nahi maujood hai Transaction mein ${label} terakhir.`

        return send({
            text: textOut,
            buttons: [quick('🔄 Refresh', `${p}Transaction ${minutes}`), quick('📅 Summary', `${p}summary`), homeBtn(p)]
        })
    } catch (e) {
        if (e.httpStatus === 404 || e.noJson) return reply('⚠️ Gateway abhi nahi ke paas hai endpoint /api/gopay/transactions. Deploy repeat gateway ke sath file Latest.')
        return reply(`❌ Gateway nahi sakta hai contacted:\n${scrub(e?.message || e)}`)
    }
}

handler.command = ['transaksi']
handler.tags = ['store']
handler.help = ['transaksi']

export default handler
