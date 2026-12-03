// cr: Abdul MD
import { tempMailRead } from '../../lib/services/scraper.js'

// Read karein fill karein paigham email temporary (ID se .cekmail)
const fail = (reply, e) => reply(e.friendly ? e.message : `❌ ${e.message}`)

async function read(reply, prefix, id) {
    if (!id) return reply(`Misaal: ${prefix}pesanmail <message_id>`)

    const msg = await tempMailRead(id)
    const rawContent = msg.content || ''

    // lein sab link pehle tag HTML dibuang
    const links = [...new Set(rawContent.match(/(https?:\/\/[^\s"'<>]+)/g) || [])]
    const linkSection = links.length
        ? '\n\n🔗 *Link jo Found:*\n' + links.map((link, i) => `${i + 1}. ${link}`).join('\n')
        : ''

    const cleanContent = rawContent.replace(/<[^>]*>/g, '').trim()

    return reply(`📨 *Fill karein Paigham*
📌 Subjek: ${msg.subject}
👤 Se: ${msg.from} <${msg.fromEmail}>
🕐 Received: ${msg.receivedAt}
🆔 ID: ${msg.id}

📬 Paigham:
${cleanContent || '(Maujood nahi hai fill karein)'}${linkSection}`)
}

let handler = async (m, { text, reply, prefix }) => {
    try {
        return await read(reply, prefix, String(text || '').trim())
    } catch (e) {
        fail(reply, e)
    }
}

handler.command = ['pesanmail']
handler.help = ['pesanmail <id>']
handler.tags = ['tools']

export default handler
