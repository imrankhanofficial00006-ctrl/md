// cr: Abdul MD
// Convert text / Document jo mein-reply ban gaya file ke sath naam & ekstensi Options
import { TOFILE_MIME } from '../../lib/core/file.js'

let handler = async (m, { sock, text, reply, prefix, command }) => {
    const q = m.quoted
    const formats = Object.keys(TOFILE_MIME).join(', ')

    if (!q) {
        return reply(
            `Misaal:\n${prefix}${command} namafile.js (reply text / Document)\n\n` +
            `Format supported:\n${formats}`
        )
    }

    if (!text) return reply('❌ Naam file fill karna lazmi hai')

    const fileName = text.trim()
    const ext = fileName.split('.').pop().toLowerCase()
    const mimetype = TOFILE_MIME[ext]

    if (!mimetype) {
        return reply(`❌ Ekstensi .${ext} nahi supported\n\nUse karein ghalat ek:\n${formats}`)
    }

    try {
        let content
        if (q.mtype === 'documentMessage') content = await q.download()
        else if (q.text) content = q.text
        else return reply('❌ Reply zaroori hai berupa text ya Document')

        await sock.sendMessage(m.chat, {
            document: Buffer.isBuffer(content) ? content : Buffer.from(content),
            fileName,
            mimetype,
            caption: '✅ Kamyab convert *tofile!*'
        }, { quoted: m })
    } catch (e) {
        console.error(e)
        reply('⚠️ Nakaam bana raha file')
    }
}

handler.command = ['tofile']
handler.help = ['tofile <namafile.ext>']
handler.tags = ['convert']

export default handler
