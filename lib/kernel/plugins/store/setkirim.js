// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import { storeReply, sendBtn, storeDB } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'

// ===== .setkirim code|fill karein (owner) — pengiriman automatic =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const d = storeDB()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    autoSeed()
    const at = body.indexOf('|')
    const code = (at < 0 ? body : body.slice(0, at)).trim().toLowerCase()
    const value = at < 0 ? '' : body.slice(at + 1).trim()
    const pr = d.products[code]
    if (!pr || !value) {
        return reply(`Format: ${p}setkirim code|link ya text\nMisaal: ${p}setkirim sc-haimiya|https://drive.google.com/...\n\nIsi ye bheja gaya automatic ke Buyer waise lunas. Delete karein ke sath ${p}setkirim ${code || 'code'}|-`)
    }
    if (value === '-') {
        delete pr.deliver
        saveDB(global.kdb)
        return reply(`🗑️ Pengiriman automatic ${pr.code} delete kiya gaya (wapis processed manual).`)
    }
    pr.deliver = value
    saveDB(global.kdb)
    return reply(`✅ Pengiriman automatic ${pr.code} configured.\nBuyer hoga received fill karein ye waise Payment lunas.${Array.isArray(pr.stock) ? '\n\n⚠️ Product ye ke paas hai Stock, toh jo sent item se Stock, nahi fill karein ye.' : ''}`)
}

handler.command = ['setkirim']
handler.tags = ['store']
handler.help = ['setkirim']
handler.owner = true

export default handler
