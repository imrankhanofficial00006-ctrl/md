// cr: Abdul MD
import { storeReply, cfg, STATUS, rp, quick, sendBtn, pollNow, merchantDB } from '../../lib/store/merchant.js'
import { toPN } from '../../lib/engine/plugins.js'
import { donations } from '../../lib/store/donate.js'

// ===== .cekdonasi [id] =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const db = merchantDB()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    const buyer = await toPN(sock, m.sender)
    const digits = body.replace(/\D/g, '')
    const don = digits
        ? db.donations[`DON-${digits.padStart(4, '0')}`]
        : donations().filter(d => d.buyer === buyer).sort((a, b) => b.createdAt - a.createdAt)[0]
    if (!don || (!isOwner && don.buyer !== buyer)) return send({ text: 'Aap abhi nahi ke paas hai Donate.', buttons: [quick('💝 Donate', `${p}Donate`)] })
    if (don.status === 'done') return send({ text: `✅ Donate *${don.id}* (${rp(don.total)}) ho chuka received. Shukriya! 🙏`, buttons: [quick('🏆 List Donatur', `${p}donatur`)] })
    if (!['pending', 'waiting', 'expired'].includes(don.status)) return send({ text: `Donate *${don.id}* berstatus: ${STATUS[don.status] || don.status}.`, buttons: [quick('💝 Donate', `${p}Donate`)] })

    await pollNow()
    if (db.donations[don.id].status === 'done') return // paigham Shukriya ho chuka bheja gaya automatic
    return send({
        text: `⏳ Donate *${don.id}* (${rp(don.total)}) abhi nahi Detected.\nSystem checking automatic har ${c.pollSec} second, thora intezar karein baad paying.`,
        buttons: [quick('🔄 Check karein Dobara', `${p}cekdonasi ${don.id}`), quick('🚫 Cancel karein', `${p}bataldonasi`)]
    })
}

handler.command = ['cekdonasi']
handler.tags = ['store']
handler.help = ['cekdonasi']

export default handler
