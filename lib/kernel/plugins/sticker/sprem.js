// cr: Abdul MD
import { sendPremiumSticker } from '../../lib/engine/plugins.js'

// Bhejein repeat sticker ke sath atribut avatar / AI / premium
let handler = async (m, { sock, jid, reply }) => {
    const q = m.quoted
    if (q?.mtype !== 'stickerMessage') return reply('Reply sticker WEBP normal pehle.')
    if (q.mimetype !== 'image/webp') return reply('Ye nahi hai sticker WEBP normal. Ke liye lottie/application/was farq Method.')

    try {
        const buffer = await q.download()
        await sendPremiumSticker(sock, jid, buffer, { isAnimated: q.isAnimated, quoted: m })
    } catch (e) {
        console.error('[SPREM]', e)
        reply('Nakaam inject atribut sticker. Check karein console.')
    }
}

handler.command = ['sprem']
handler.help = ['sprem']
handler.tags = ['sticker']

export default handler
