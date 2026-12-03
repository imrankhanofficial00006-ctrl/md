// cr: Abdul MD
import { storeReply, storeDB, resolveScript, sendScriptFile, hasScript, scriptSource } from '../../lib/store/merchant.js'
import { autoSeed } from '../../lib/store/catalog.js'
import { clearScriptCache } from '../../lib/store/urlfile.js'

// ===== .tesscript <kode> [fresh]  |  .tesscript clear =====
let handler = async (m, { sock, text, prefix, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const [codeRaw, flag] = (text || '').trim().split(/\s+/)
    autoSeed()
    const d = storeDB()

    if (codeRaw === 'clear') return reply(`🧹 Cache script delete kiya gaya (${clearScriptCache()} file).`)
    const code = String(codeRaw || '').toLowerCase()
    const pr = d.products[code]
    if (!pr) return reply(`Format: ${p}tesscript <kode> [fresh]\nMisaal: ${p}tesscript sc-haimiya\nDelete karein cache: ${p}tesscript clear`)
    if (!hasScript(pr)) return reply(`Product ${code} nahi ke paas hai file/url script.`)

    if (flag === 'fresh' && pr.url) clearScriptCache(pr.url)
    await reply(`⏳ Fetch kar raha hai script ${code} se ${scriptSource(pr)} ...`)
    const t = Date.now()
    const f = await resolveScript(pr)
    if (!f.ok) return reply(`❌ Nakaam: ${f.reason}`)
    const ok = await sendScriptFile(sock, m.chat, pr, m)
    return reply(ok
        ? `✅ ${f.name} (${(f.size / 1048576).toFixed(2)} MB) Sent mein ${((Date.now() - t) / 1000).toFixed(1)} second${f.cached ? ' (se cache)' : ''}.`
        : '❌ File Ready lekin Failed sent chat mein.')
}

handler.command = ['tesscript']
handler.tags = ['store']
handler.help = ['tesscript']
handler.owner = true

export default handler
