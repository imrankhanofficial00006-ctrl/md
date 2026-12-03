// cr: Abdul MD
import { pickImage } from '../../lib/core/file.js'
import { need, pickTarget, assertCanPost, explain } from './setch.js'

let handler = async (m, { sock, text, prefix, reply }) => {
    const p = prefix || '.'
    try {
        const t = await pickTarget(sock, String(text || ''), p)
        assertCanPost(t)
        need(sock, 'newsletterUpdatePicture')
        const img = pickImage(m)
        if (!img) return reply(`Bhejein ya reply karein ek tasveer ke sath ${p}chpp.`)
        const buffer = await img.download()
        if (!Buffer.isBuffer(buffer)) return reply('Nakaam download kar raha tasveer. Koshish karein bhejein repeat.')
        await sock.newsletterUpdatePicture(t.id, buffer)
        return reply(`✅ Photo Channel *${t.name}* updated.`)
    } catch (err) {
        console.log('[CH] chpp:', err.message)
        return reply(`❌ ${explain(err)}`)
    }
}

handler.command = ['chpp']
handler.help = ['chpp (reply foto)']
handler.tags = ['channel']
handler.owner = true

export default handler
