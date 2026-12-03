// cr: Abdul MD
import { getMeta, resolveTargets, botMember, memberId, waError } from '../../lib/platform/wa.js'

const ACTION = { kick: 'remove', promote: 'promote', demote: 'demote' }
const DONE = { remove: 'removed se Group', promote: 'banaya gaya admin', demote: 'diturunkan se admin' }

const STATUS = {
    200: '✅ Success! Add ho gaya',
    408: '⏳ naya sirf exit, abhi nahi sakta added',
    409: 'ℹ️ pehle se maujood hai Group mein',
    401: '⛔ memblokir ye Number',
    403: '🔒 privasi dibatasi, Invitation sent ke zariye chat Private',
    500: '⚠️ Failed added'
}

async function addMember(m, { sock, text, jid, reply, example }) {
    const numbers = [...new Set((String(text).match(/\d{8,15}/g) || []).map(n => n.replace(/^0/, '62')))]
    if (!numbers.length) return example('628123456789 628987654321')

    const res = await sock.groupParticipantsUpdate(jid, numbers.map(n => `${n}@s.whatsapp.net`), 'add')
    const meta = await getMeta(sock, jid, true).catch(() => null)
    const lines = []

    for (const r of res || []) {
        const status = Number(r.status)
        lines.push(`-▢ @${memberId(r.jid)} ${STATUS[status] || `code ${status}`}`)
        if (status === 403) {
            try {
                const code = await sock.groupInviteCode(jid)
                await sock.sendMessage(r.jid, { text: `Aap invited Group mein *${meta?.subject || 'Group'}*:\nhttps://chat.whatsapp.com/${code}` })
            } catch {}
        }
    }

    return reply(`*▢ Add karein MEMBER*\n${lines.join('\n')}`, { mentions: (res || []).map(r => r.jid) })
}

let handler = async (m, ctx) => {
    const { sock, text, command, jid, reply, example } = ctx

    try {
        if (command === 'addmember') return await addMember(m, ctx)

        const action = ACTION[command]
        const meta = await getMeta(sock, jid, true)
        const me = botMember(sock, meta)

        const targets = resolveTargets(m, text, meta).filter(p => p.id !== me?.id && !(action === 'remove' && p.admin === 'superadmin'))
        if (!targets.length) return example('@user (ya reply pesannya)')

        await sock.groupParticipantsUpdate(jid, targets.map(p => p.id), action)
        return reply(
            targets.map(p => `-▢ @${memberId(p.id)} ${DONE[action]}`).join('\n'),
            { mentions: targets.map(p => p.id) }
        )
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['member', 'kick', 'addmember', 'demote', 'promote']
handler.as = 'kick'
handler.tags = ['group']
handler.group = true

export default handler
