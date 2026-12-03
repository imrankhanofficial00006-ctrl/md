// cr: Abdul MD
import { getMeta, resolveTargets, botMember, botIsAdmin, memberId, waError } from '../../lib/platform/wa.js'
import { isOwnerNumber } from '../../lib/core/system.js'
import { memberIds, addMute, delMute, clearMute, listMute, isChatBanned, setChatBanned, parseDuration, formatRemaining } from '../../lib/core/data.js'

// .banchat / .unbanchat : bot mengabaikan ek group (sirf owner jo abhi bhi sakta hai use karta hai bot wahan)
// .mute @user [Duration] : sab paigham member wo delete kiya gaya bot (bot zaroori hai admin)
// Duration: 30m, 1h, 2d, 1w, 1mo; baghair Duration = pahunch gaya mein-unmute
// .unmute @user | .unmute all | .listmute
// Admin group, owner, aur bot khud nahi sakta hai mein-mute.

async function isOwnerMember(sock, p) {
    for (const id of memberIds(p)) if (await isOwnerNumber(sock, id)) return true
    return false
}

let handler = async (m, ctx) => {
    const { sock, text = '', command, jid, isOwner, reply, example } = ctx

    try {
        if (command === 'banchat' || command === 'unbanchat') {
            if (!isOwner) return reply(global.mess.owner)
            const ban = command === 'banchat'
            if (ban === isChatBanned(jid)) return reply(ban ? 'Is Group ho chuka mein-banchat.' : 'Is Group nahi ho raha mein-banchat.')
            setChatBanned(jid, ban)
            return reply(ban
                ? '🔇 Bot abhi mengabaikan is Group. Sirf owner jo abhi bhi sakta use karta hai bot yahan.\nPenjaga Group jo Active hai (antilink wagera) Fixed working.\nOpen karein dobara ke sath .unbanchat'
                : '🔊 Banchat dicabut. Bot merespon dobara is Group mein.')
        }

        if (command === 'listmute') {
            const rows = listMute(jid)
            if (!rows.length) return reply('Nahi maujood hai member jo di-mute.')
            return reply(`*▢ List MUTE* (${rows.length})\n${rows.map(e => `-▢ @${memberId(e.jid || e.ids[0])} (${e.until ? 'Remaining ' + formatRemaining(e.until) : 'permanen'})`).join('\n')}`, { mentions: rows.map(e => e.jid).filter(Boolean) })
        }

        if (command === 'unmute') {
            if (text.trim().toLowerCase() === 'all') {
                const n = clearMute(jid)
                return reply(n ? `✅ ${n} member di-unmute.` : 'Maujood nahi hai member jo mein-mute.')
            }
            const meta = await getMeta(sock, jid, true)
            const done = []
            for (const p of resolveTargets(m, text, meta)) if (delMute(jid, memberIds(p))) done.push(p.id)
            // member jo ho chuka bahir niklein group: cocokkan se number jo diketik
            for (const n of String(text).match(/\d{8,15}/g) || []) if (delMute(jid, [n.replace(/^0/, '62')])) done.push(`${n}@s.whatsapp.net`)
            if (!done.length) return example('@user | all (ya reply pesannya)')
            return reply(done.map(j => `-▢ @${memberId(j)} di-unmute`).join('\n'), { mentions: done })
        }

        // mute
        const meta = await getMeta(sock, jid, true)
        const me = botMember(sock, meta)
        const found = resolveTargets(m, text, meta)
        if (!found.length) return example('@user [30m|1h|2d] (ya reply pesannya)')

        const dur = text.split(/\s+/).map(parseDuration).find(Boolean) // null = baghair limit waqt
        const ms = dur?.ms ?? null

        const ok = [], skip = []
        for (const p of found) {
            if (p.id === me?.id) skip.push(`@${memberId(p.id)} (bot khud)`)
            else if (p.admin) skip.push(`@${memberId(p.id)} (admin nahi sakta hai di-mute)`)
            else if (await isOwnerMember(sock, p)) skip.push(`@${memberId(p.id)} (owner)`)
            else { addMute(jid, memberIds(p), p.id, ms); ok.push(p) }
        }

        const lines = [
            ...ok.map(p => `-▢ @${memberId(p.id)} di-mute${ms ? ` dauran ${formatRemaining(Date.now() + ms)}` : ''}`),
            ...skip.map(s => `-▢ ${s}`)
        ]
        if (ok.length && !botIsAdmin(sock, meta)) lines.push('', '⚠️ Bot abhi nahi toh admin, Message wo log abhi nahi sakta deleted. Jadikan bot admin pehle.')
        return reply(lines.join('\n'), { mentions: found.map(p => p.id) })
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['mute', 'banchat', 'listmute', 'unbanchat', 'unmute']
handler.tags = ['group']
handler.group = true
handler.admin = true // banchat Fixed checked sirf owner mein mein

export default handler
