// cr: Abdul MD
import { storeReply, cfg, STATUS, rp, quick, sendBtn, pollNow, storeDB } from '../../lib/store/merchant.js'
import { toPN } from '../../lib/engine/plugins.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { homeBtn, KINDS, entriesOf, findEntry, parseOrderId } from '../../lib/store/order.js'

// ===== .cekorder [id] — check karein Payment abhi (Shop, Rent, ya Donate) =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const d = storeDB()
    autoSeed()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    const buyer = await toPN(sock, m.sender)
    const id = parseOrderId(body)
    const entry = id
        ? findEntry(id)
        : entriesOf(buyer).sort((a, b) => b.o.createdAt - a.o.createdAt)[0]
    if (!entry || (!isOwner && entry.o.buyer !== buyer)) {
        return send({ text: 'Aap abhi nahi ke paas hai order.', buttons: [quick('Katalog Product', `${p}order`), homeBtn(p)] })
    }
    const { kind, o } = entry
    if (o.status === 'done') {
        return send({ text: `✅ ${entry.emoji} *${o.id}* ho chuka lunas aur khatam.`, buttons: [quick('📜 History', `${p}riwayatorder`), homeBtn(p)] })
    }
    if (!o.gw || !['pending', 'waiting', 'expired'].includes(o.status)) {
        return send({ text: `${entry.emoji} *${o.id}* berstatus: ${STATUS[o.status] || o.status}.`, buttons: [quick('🍰 Katalog Product', `${p}order`), homeBtn(p)] })
    }
    await pollNow()
    if (KINDS[kind].get()[o.id]?.status === 'done') return // paigham kamyab ho chuka bheja gaya automatic
    return send({
        text: `⏳ Payment ${entry.emoji} *${o.id}* (${rp(o.total)}) abhi nahi Detected.\nSystem checking automatic har ${c.pollSec} second, thora intezar karein baad paying.`,
        buttons: [quick('🔄 Check karein Dobara', `${p}cekorder ${o.id}`), quick('🚫 Cancel karein Order', `${p}batalbayar`), homeBtn(p)]
    })
}

handler.command = ['cekorder']
handler.tags = ['store']
handler.help = ['cekorder']

export default handler
