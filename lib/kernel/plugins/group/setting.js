// cr: Abdul MD
import { waError } from '../../lib/platform/wa.js'

const EPHEMERAL = { off: 0, '1d': 86400, '7d': 604800, '90d': 7776000 }

async function pickImage(m) {
    if (m.mtype === 'imageMessage') return m.download()
    if (m.quoted?.mtype === 'imageMessage') return m.quoted.download()
    return null
}

let handler = async (m, { sock, text, command, jid, reply, example }) => {
    try {
        if (command === 'setnamegc') {
            if (!text) return example('Group Name Naya')
            await sock.groupUpdateSubject(jid, text.trim().slice(0, 100))
            return reply('Naam group kamyab tabdeel kiya gaya.')
        }

        if (command === 'setdescgc') {
            if (!text) return example('Description naya (type karein "delete karein" ke liye emptying)')
            await sock.groupUpdateDescription(jid, text.trim().toLowerCase() === 'hapus' ? '' : text.trim())
            return reply('Tafseel group kamyab tabdeel kiya gaya.')
        }

        if (command === 'setppgc') {
            const image = await pickImage(m)
            if (!image) return reply('Bhejein Photo ke sath caption setppgc, ya reply Photo ke sath setppgc.')
            await sock.updateProfilePicture(jid, image)
            return reply('Photo group kamyab tabdeel kiya gaya.')
        }

        // ephemeral
        const value = EPHEMERAL[(text || '').trim().toLowerCase()]
        if (value === undefined) return example('1d | 7d | 90d | off')
        await sock.groupToggleEphemeral(jid, value)
        return reply(value ? `Paigham temporary on (${text.trim().toLowerCase()}).` : 'Message temporary turned OFF.')
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['setting', 'setnamegc', 'ephemeral', 'setdescgc', 'setppgc']
handler.as = 'setnamegc'
handler.tags = ['group']
handler.group = true

export default handler
