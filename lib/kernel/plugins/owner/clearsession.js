// cr: Abdul MD
import { cleanSessionFiles } from '../../lib/db/session-backup.js'

// Clean karein Session enkripsi damaged (penyebab "Bad MAC") Baghair logout. Function intinya maujood hai mein
// lib/db/session-backup.js (cleanSessionFiles), istemal hota hai bhi ki taraf se `npm run clean-session`.
const fmt = (bytes) => bytes > 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`

let handler = async (m, { reply }) => {
    const { found, files, bytes, failed } = cleanSessionFiles()
    if (!found) return reply('Folder session nahi mila.')

    return reply(
        `* CLEAR SESSION*\n` +
        `File delete kiya gaya : *${files}*\n` +
        `Space khali : *${fmt(bytes)}*` +
        (failed ? `\nFailed delete karein : ${failed} file` : '') +
        `\n\n_creds.json Fixed Safe, bot nahi logout. Session chat hoga terbentuk repeat automatic; agar maujood hai paigham sempat nakaam terbaca thora, wo normal._`
    )
}

handler.command = ['clearsession', 'clean-session', 'cleansession']
handler.help = ['clearsession']
handler.tags = ['owner']
handler.owner = true

export default handler
