// cr: Abdul MD
import { getMeta } from '../../lib/platform/wa.js'
import { resolveIds, findPremium, formatRemaining, formatDate } from '../../lib/core/data.js'

let handler = async (m, { sock, jid, sender, isOwner, reply }) => {
    if (isOwner) return reply('Aap owner, automatic ke paas hai Access premium baghair limit waqt.')

    const meta = m.isGroup ? await getMeta(sock, jid).catch(() => null) : null
    const ids = await resolveIds(sock, [sender, m.key.participantAlt, m.key.participantPn], meta)
    const hit = findPremium(ids)
    if (!hit) return reply('Aap abhi nahi premium.')

    const { until } = hit[1]
    return reply(until === null ? '✅ Aap premium permanen.' : `✅ Aap premium.\nRemaining: ${formatRemaining(until)}\nSampai: ${formatDate(until)}`)
}

handler.command = ['cekprem']
handler.tags = ['main']

export default handler
