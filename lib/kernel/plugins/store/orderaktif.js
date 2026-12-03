// cr: Abdul MD
import { storeReply, cfg, ACTIVE, STATUS, rp, tagOf, quick, sendBtn, storeDB, merchantDB } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { homeBtn } from '../../lib/store/order.js'

// ===== .orderaktif (owner) — sab jo waiting Payment =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const d = storeDB()
    autoSeed()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
    const all = [
        ...Object.values(d.orders).map(o => ({ ...o, label: o.name })),
        ...Object.values(global.kdb?.sewa?.orders || {}).map(o => ({ ...o, label: `Rent ${o.planName}` })),
        ...Object.values(merchantDB().donations).map(o => ({ ...o, label: 'Donate' }))
    ].filter(o => ACTIVE.has(o.status)).sort((a, b) => a.createdAt - b.createdAt)
    const lines = all.map(o => `🧾 *${o.id}* — ${o.label}\n   ${rp(o.total)}  |  ${STATUS[o.status]}  |  @${tagOf(o.buyer)}${o.gw ? '  |  ⚡auto' : ''}`)
    return send({
        text: all.length ? `*Waiting Payment (${all.length})*\n\n${lines.join('\n\n')}` : 'Maujood nahi hai jo waiting.',
        mentions: all.map(o => o.buyer),
        buttons: [quick('🔄 Refresh', `${p}orderaktif`), quick('🩺 Check karein Gateway', `${p}merchantcek`), homeBtn(p)]
    })
}

handler.command = ['orderaktif']
handler.tags = ['store']
handler.help = ['orderaktif']

export default handler
