// cr: Abdul MD
import { pickMedia } from '../../lib/core/file.js'
import { sendPtv } from '../../lib/engine/plugins.js'

// Bhejein media jo mein-reply ke taur par video round (PTV)
let handler = async (m, { sock, jid, reply, prefix, command }) => {
    const media = pickMedia(m)
    if (!media || !/webp|image|video|gif|viewOnce/.test(media.mime)) {
        return reply(`Reply Media ke sath command\n\n${prefix}${command}`)
    }

    try {
        await sendPtv(sock, jid, await media.download(), m)
    } catch (e) {
        console.error('[TOPTV]', e)
        reply('Nakaam bhej raha video round.')
    }
}

handler.command = ['toptv']
handler.help = ['toptv']
handler.tags = ['convert']

export default handler
