// cr: Abdul MD
import { saveDB } from '../../lib/core/system.js'
import { storeReply, sendBtn, quick } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { getDB, expireOrders } from '../../lib/store/shop.js'

// ===== .addstok code item (ek item per Row) =====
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
    const lines = body.split('\n')
    const first = (lines.shift() || '').trim()
    const code = (first.split(/\s+/)[0] || '').toLowerCase()
    const rest = first.slice(code.length).trim()
    const pr = d.products[code]
    if (!pr) return reply(`Format: ${p}addstok code <item>\nKe liye bohot item, taruh ek item per Row:\n${p}addstok netflix\nakun1@mail.com|pass1\nakun2@mail.com|pass2`)
    const items = [rest, ...lines].map(s => s.trim()).filter(Boolean)
    if (!items.length) return reply('Itemnya khali. Likhein item mein Row agla / Next (ek item per Row).')
    if (!Array.isArray(pr.stock)) pr.stock = []
    pr.stock.push(...items)
    saveDB(global.kdb)
    return reply(`✅ ${items.length} item shamil kiya gaya ke ${pr.code}.\nTotal Stock: ${pr.stock.length}`)
}

handler.command = ['addstok']
handler.tags = ['store']
handler.help = ['addstok']
handler.owner = true

export default handler
