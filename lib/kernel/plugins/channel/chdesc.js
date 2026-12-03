// cr: Abdul MD
import { need, pickTarget, assertCanPost, explain } from './setch.js'

let handler = async (m, { sock, text, prefix, reply }) => {
    const p = prefix || '.'
    try {
        const t = await pickTarget(sock, String(text || ''), p)
        assertCanPost(t)
        need(sock, 'newsletterUpdateDescription')
        if (!t.rest) return reply(`Fill karein tafseel naya.\nMisaal: ${p}chdesc Update feature bot`)
        if (t.rest.length > 500) return reply('Tafseel Max 500 Character.')
        await sock.newsletterUpdateDescription(t.id, t.rest)
        return reply(`✅ Tafseel Channel *${t.name}* updated.`)
    } catch (err) {
        console.log('[CH] chdesc:', err.message)
        return reply(`❌ ${explain(err)}`)
    }
}

handler.command = ['chdesc']
handler.help = ['chdesc <teks>']
handler.tags = ['channel']
handler.owner = true

export default handler
