// cr: Abdul MD
import { need, normalize, setCurrent, link, ChannelError, explain } from './setch.js'

let handler = async (m, { sock, text, prefix, reply }) => {
    const p = prefix || '.'
    const raw = String(text || '')
    try {
        need(sock, 'newsletterCreate')
        const [name, ...d] = raw.split('|')
        const desc = d.join('|').trim()
        if (!name.trim()) return reply(`Format: ${p}chcreate <naam saluran> | <tafseel>\nMisaal: ${p}chcreate Info Abdul MD | Update feature bot`)
        if (name.trim().length > 100) return reply('Naam Channel Max 100 Character.')
        const md = normalize(await sock.newsletterCreate(name.trim(), desc || undefined))
        if (!md.id) throw new ChannelError('Channel created, lekin WhatsApp nahi returning datanya. Check karein mein App.')
        setCurrent({ id: md.id, name: md.name || name.trim(), role: md.role || 'OWNER' })
        return reply(`✅ Channel banaya gaya: *${md.name || name.trim()}*\n🆔 ${md.id}${md.invite ? `\n🔗 ${link(md.invite)}` : ''}\nHo chuka banaya gaya Channel default (${p}swch, ${p}playch).`)
    } catch (err) {
        console.log('[CH] chcreate:', err.message)
        return reply(`❌ ${explain(err)}`)
    }
}

handler.command = ['chcreate']
handler.help = ['chcreate <nama> | <deskripsi>']
handler.tags = ['channel']
handler.owner = true

export default handler
