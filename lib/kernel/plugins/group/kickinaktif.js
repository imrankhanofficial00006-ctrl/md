// cr: Abdul MD
// Member nahi on (ki bunyad par pelacak Activity bot, sama jaise .band hai).
//   .listinaktif [din] list member jo nahi chat dauran N din (default 7)
//   .kickinaktif [din] pratinjau kaun jo hoga nikala gaya
//   .kickinaktif [din] ya sahi-sahi removing (Max 100 shakhs bohot Road)
// Admin group, Bot Owner, aur bot khud nahi kabhi calculated. Bot zaroori hai admin ke liye removing.
import { getMeta, getActivity, memberId, waError } from '../../lib/platform/wa.js'
import { isOwnerNumber, sleep } from '../../lib/core/system.js'

const DAY = 864e5
const MAX_KICK = 100
const idsOf = (p) => [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean)

async function findQuiet(sock, meta, jid, days) {
    const { since, seen } = getActivity(jid)
    const trackedDays = (Date.now() - since) / DAY
    if (trackedDays < days) return { error: `Bot naya memantau Activity dauran ${trackedDays.toFixed(1)} din, abhi nahi sirf ke liye menilai ${days} din.\nTry karein number din jo zyada chota.` }

    const limit = Date.now() - days * DAY
    const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(memberId)
    const quiet = []
    for (const p of meta.participants) {
        if (p.admin) continue
        const keys = idsOf(p).map(memberId)
        if (keys.some(k => me.includes(k))) continue
        if (Math.max(0, ...keys.map(k => seen[k] || 0)) >= limit) continue
        let owner = false
        for (const k of keys) if (await isOwnerNumber(sock, k)) { owner = true; break }
        if (!owner) quiet.push(p)
    }
    return { quiet }
}

let handler = async (m, { sock, text, command, prefix, jid, reply }) => {
    try {
        const tokens = String(text || '').split(/\s+/).filter(Boolean)
        const days = Math.min(Math.max(parseInt(tokens.find(t => /^\d+$/.test(t))) || 7, 1), 365)
        const confirm = tokens.some(t => /^(ya|yes|y)$/i.test(t))

        const meta = await getMeta(sock, jid, true)
        const { quiet, error } = await findQuiet(sock, meta, jid, days)
        if (error) return reply(error)
        if (!quiet.length) return reply(`Sab member ho chuka on mein ${days} din aakhri.`)

        if (command === 'listinaktif') {
            const shown = quiet.slice(0, 60)
            return reply(
                `*▢ Nahi On ${days} Din* (${quiet.length})\n${shown.map(p => `-▢ @${memberId(p.id)}`).join('\n')}` +
                (quiet.length > shown.length ? `\n...aur ${quiet.length - shown.length} baqi` : '') +
                `\n\n_Admin nahi calculated. Remove karein sab kuch: ${prefix}kickinaktif ${days}_`,
                { mentions: shown.map(p => p.id) }
            )
        }

        const targets = quiet.slice(0, MAX_KICK)
        if (!confirm) {
            return reply(
                `⚠️ *${targets.length} member* nahi on ${days} din hoga nikala gaya` +
                (quiet.length > MAX_KICK ? ` (se total ${quiet.length}, Max ${MAX_KICK} bohot Road)` : '') +
                `.\nDekhein daftarnya: ${prefix}listinaktif ${days}\n\nType karein *${prefix}kickinaktif ${days} ya* ke liye continue kar raha hai.`
            )
        }

        await reply(`Removing ${targets.length} member...`)
        let ok = 0
        for (let i = 0; i < targets.length; i += 5) {
            const batch = targets.slice(i, i + 5).map(p => p.id)
            const res = await sock.groupParticipantsUpdate(jid, batch, 'remove')
            ok += (res || []).filter(r => String(r.status) === '200').length
            if (i + 5 < targets.length) await sleep(2000)
        }
        return reply(`✅ Khatam. ${ok} se ${targets.length} member nikala gaya.`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['kickinaktif', 'listinaktif']
handler.help = ['listinaktif [hari]', 'kickinaktif [hari]']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
