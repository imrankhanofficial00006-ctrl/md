// cr: Abdul MD
import { rp, db, wib } from '../../lib/store/sociabuzz.js'

// ===== .sbcek [id] =====
let handler = async (m, { sock, text, command, prefix, reply }) => {
    const p = prefix || '.'
    const body = (text || '').trim()
    const list = Object.values(db().trx)
    const trx = body
        ? db().trx[body.toUpperCase()]
        : list.filter(t => t.sender === m.sender).sort((a, b) => new Date(b.created) - new Date(a.created))[0]
    if (!trx) return reply('Transaction nahi mila.')
    const expired = Date.now() > new Date(trx.expired).getTime()
    return reply(
        `🧾 *${trx.id}*\n\n` +
        `Method : ${trx.method.toUpperCase()}\n` +
        `Total  : ${rp(trx.total)}\n` +
        `Banaya gaya : ${wib(trx.created)} WIB\n` +
        `Limit  : ${wib(trx.expired)} WIB\n` +
        `Status : ${expired ? '⌛ Expired' : '⏳ Waiting Payment'}\n\n` +
        `_Status Payment checked manual ke zariye link/App pembayaranmu._`
    )
}

handler.command = ['sbcek']
handler.tags = ['store']
handler.help = ['sbcek']

export default handler
