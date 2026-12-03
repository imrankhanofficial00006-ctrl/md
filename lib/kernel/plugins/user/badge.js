// cr: Abdul MD
// .badge [@user] -> koleksi badge + progres. Badge bhi show mein .usercard
import { toPN } from '../../lib/engine/plugins.js'
import { badgeDetail } from '../../lib/rpg/extra.js'

let handler = async (m, { sock, reply, sender }) => {
    const target = m.mentionedJid?.[0] || m.quoted?.sender
    const jid = await toPN(sock, target || sender)
    const d = badgeDetail(jid)
    const nama = target ? `@${String(jid).split('@')[0]}` : 'aap'
    await reply(
        `🏅 *BADGE ${nama.toUpperCase()}*\nOpen: *${d.dapat}/${d.total}* • Streak Daily: *${d.streak}* din\n\n${d.teks}\n\n_Hadiah bheja gaya automatic waqt badge Open._`,
        { mentions: target ? [jid] : [] }
    )
}

handler.help = ['badge [@user]']
handler.tags = ['user']
handler.command = ['badge']
export default handler
