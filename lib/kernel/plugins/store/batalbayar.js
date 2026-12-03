// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import { storeReply, cfg, quick, sendBtn, storeDB } from '../../lib/store/merchant.js'
import { toPN } from '../../lib/engine/plugins.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { homeBtn, entriesOf } from '../../lib/store/order.js'

// ===== .batalbayar — cancel karein order jo abhi nahi paid (Shop, Rent, Donate) =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const d = storeDB()
    autoSeed()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    const buyer = await toPN(sock, m.sender)
    const pending = entriesOf(buyer).filter(e => e.o.gw && e.o.status === 'pending')
    if (!pending.length) return send({ text: 'Nahi maujood hai order automatic jo sakta hai cancelled.', buttons: [homeBtn(p)] })
    for (const e of pending) e.o.status = 'cancelled'
    saveDB(global.kdb)
    return send({
        text: `🚫 Cancelled: ${pending.map(e => `${e.emoji} *${e.o.id}*`).join(', ')}\nMat Pay karein QR jo ho chuka bheja gaya ya.`,
        buttons: [quick('Katalog Product', `${p}order`), homeBtn(p)]
    })
}

handler.command = ['batalbayar']
handler.tags = ['store']
handler.help = ['batalbayar']

export default handler
