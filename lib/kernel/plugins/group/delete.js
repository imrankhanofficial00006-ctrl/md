// cr: Abdul MD
import { waError } from '../../lib/platform/wa.js'

let handler = async (m, { sock, jid, reply }) => {
    if (!m.quoted?.id) return reply('Paigham ko reply karein jo chahte hain delete kiya gaya.')

    try {
        await sock.sendMessage(jid, { delete: m.quoted.fakeKey })
        await sock.sendMessage(jid, { delete: m.key }).catch(() => null) // shamil hon delete karein perintahnya
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['delete']
handler.subs = ['d']
handler.tags = ['group']
handler.group = true

export default handler
