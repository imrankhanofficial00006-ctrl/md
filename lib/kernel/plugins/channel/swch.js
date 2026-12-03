// cr: Abdul MD
import { pickMedia } from '../../lib/core/file.js'
import { pickTarget, assertCanPost, getCurrent, explain } from './setch.js'

let handler = async (m, { sock, text, prefix, reply }) => {
    const p = prefix || '.'
    try {
        const t = await pickTarget(sock, text, p)

        let media = null
        const pm = pickMedia(m)
        if (pm && ['imageMessage', 'videoMessage', 'audioMessage'].includes(pm.mtype)) {
            try {
                const buffer = await pm.download()
                if (!Buffer.isBuffer(buffer)) throw new Error('buffer khali')
                media = { ...pm, buffer }
            } catch (err) {
                console.log('[CH] swch download karein media:', err.message)
                return reply('Nakaam download kar raha media. Koshish karein bhejein repeat tasveer/videonya.')
            }
        }

        let content, kind
        if (media) {
            if (media.mtype === 'imageMessage') [content, kind] = [{ image: media.buffer, caption: t.rest }, 'gambar']
            else if (media.mtype === 'videoMessage') [content, kind] = [{ video: media.buffer, caption: t.rest }, 'video']
            else [content, kind] = [{ audio: media.buffer, mimetype: media.mime || 'audio/mpeg', ptt: !!media.node?.ptt }, 'audio']
        } else {
            const body = t.rest || m.quoted?.text || m.quoted?.caption || ''
            if (!body) {
                return reply(
                    `📣 *POSTING CHANNEL*\n\n` +
                    `${p}swch <text> → posting text\n` +
                    `Bhejein/reply tasveer ya video + ${p}swch <caption>\n` +
                    `Reply audio + ${p}swch → posting audio\n` +
                    `${p}swch <link saluran> <text> → ke Channel doosra\n\n` +
                    (getCurrent() ? `💡 Destination waqt ye: ${getCurrent().name}` : `💡 Set karein Destination pehle: ${p}setch <link saluran>`)
                )
            }
            if (body.length > 2000) return reply('Text bohot lamba hai (Max 2000 Character).')
            ;[content, kind] = [{ text: body }, 'teks']
        }

        assertCanPost(t)
        await sock.sendMessage(t.id, content)
        return reply(`✅ Update (${kind}) Sent ke Channel *${t.name}*.`)
    } catch (err) {
        console.log('[CH] swch:', err.message)
        return reply(`❌ ${explain(err)}`)
    }
}

handler.command = ['swch']
handler.help = ['swch <teks> / reply media']
handler.tags = ['channel']
handler.owner = true

export default handler
