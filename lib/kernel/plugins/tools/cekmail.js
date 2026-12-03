// cr: Abdul MD
import { tempMailInbox } from '../../lib/services/scraper.js'

// Dekhein inbox email temporary. Banayein email pehle ke zariye .tempmail
const fail = (reply, e) => reply(e.friendly ? e.message : `❌ ${e.message}`)

async function inbox(reply, prefix, email) {
    if (!email) return reply(`Misaal: ${prefix}cekmail <alamat_email>`)

    const { mailbox, messages } = await tempMailInbox(email)
    if (!messages.length) return reply('📭 Abhi nahi maujood hai paigham jo dakhil hon.')

    let out = `📥 *List Paigham Dakhil hon*\n📫 Email: ${mailbox}\n\n`
    out += messages.map((v, i) => `🔹 *${i + 1}*. ${v.subject || '(Baghair Subjek)'}\n📩 ID: ${v.id}`).join('\n\n')
    return reply(out + `\n\nRead karein fill karein paigham: *${prefix}pesanmail <id>*`)
}

let handler = async (m, { text, reply, prefix }) => {
    try {
        return await inbox(reply, prefix, String(text || '').trim())
    } catch (e) {
        fail(reply, e)
    }
}

handler.command = ['cekmail']
handler.help = ['cekmail <email>']
handler.tags = ['tools']

export default handler
