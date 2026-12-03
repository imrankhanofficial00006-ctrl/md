// cr: Abdul MD
import { getMeta, resolveTargets, botMember, botIsAdmin, memberId, waError } from '../../lib/platform/wa.js'
import { formatWib } from '../../lib/core/system.js'
import { matchPlugin, routeSub } from '../../lib/engine/plugins.js'

// .group <sub> -> menu manajemen group mein ek command
// info | open | close | lock | unlock | name | desc | link | revoke | add | kick | promote | demote
// Sab feature plugin doosra folder mein plugins/group/ shamil hon toh sub-command automatic:
//   .group welcome on   .group warn @user   .group mute   .group tagall   .group enable antilink wagera.
// Plugin group naya jo added baad mein seedha appeared Menu mein baghair edit file ye.
// Baghair sub-command (ya sub-command ghalat) show list menu.
// Command purana (.kick, .welcome, .warn, wagera.) Fixed Road jaise normal.

const ACTION = { kick: 'remove', promote: 'promote', demote: 'demote' }
const DONE = { remove: 'removed se Group', promote: 'banaya gaya admin', demote: 'diturunkan se admin' }
const ADD_STATUS = {
    200: '✅ Success! Add ho gaya',
    408: '⏳ naya sirf exit, abhi nahi sakta added',
    409: 'ℹ️ pehle se maujood hai Group mein',
    401: '⛔ memblokir ye Number',
    403: '🔒 privasi dibatasi, Invitation sent ke zariye chat Private',
    500: '⚠️ Failed added'
}

const SELF = /(^|\/)group\/group\.js$/
const BUILTIN = ['info', 'open', 'close', 'lock', 'unlock', 'name', 'desc', 'link', 'revoke', 'add', 'kick', 'promote', 'demote']

// plugin doosra folder mein plugins/group/ (is ke ilawa file ye), read kiya gaya seedha se plugin jo ho raha termuat
const groupPlugins = () => Object.entries(global.plugins || {})
    .filter(([key, pl]) => typeof pl === 'function' && /(^|\/)group\//.test(key) && !SELF.test(key) && !pl.disabled && !(pl.command instanceof RegExp))
    .map(([, pl]) => pl)

const cmdsOf = (pl) => {
    const hidden = Array.isArray(pl.hide) ? pl.hide : []
    return [...new Set([].concat(pl.command || []).map(c => String(c).toLowerCase()))]
        .filter(c => c && c !== 'group' && !BUILTIN.includes(c) && !hidden.includes(c))
}

const menuText = (p) =>
`*GROUP MANAGEMENT*

• ${p}group info
• ${p}group open
• ${p}group close
• ${p}group lock
• ${p}group unlock
• ${p}group name <naam>
• ${p}group desc <tafseel>
• ${p}group link
• ${p}group revoke
• ${p}group add <number/mention>
• ${p}group kick @user
• ${p}group promote @user
• ${p}group demote @user

Target sakta hai berupa mention, reply paigham, ya number ke sath code Country.`

const otherMenu = (p) => {
    const seen = new Set()
    const blocks = []
    for (const pl of groupPlugins()) {
        const cmds = cmdsOf(pl).filter(c => !seen.has(c))
        cmds.forEach(c => seen.add(c))
        if (cmds.length) blocks.push(cmds.map(c => `• ${p}group ${c}`).join('\n'))
    }
    return blocks.length ? `\n\n*Feature Group BAQI*\n\n${blocks.join('\n\n')}\n\nMisaal: ${p}group welcome on` : ''
}

let handler = async (m, ctx) => {
    const { sock, text, prefix, jid, isAdmin, isOwner, reply } = ctx
    const raw = String(text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const arg = raw.slice(sub.length).trim()
    const p = prefix || '.'

    if (!BUILTIN.includes(sub)) {
        // nahi hai default: talash karein mein plugin group doosra, phir run karein seolah dipanggil seedha (.welcome on)
        const target = sub && groupPlugins().find(pl => matchPlugin(pl, sub))
        if (!target) return reply(menuText(p) + otherMenu(p))

        const routed = routeSub(target, sub, arg)
        if (target.owner && !isOwner) return reply(global.mess.owner)
        if (target.premium && !ctx.isPremium) return reply(global.mess.premium)
        if (target.admin && !isAdmin && !isOwner) return reply(global.mess.admin)

        return target(m, {
            ...ctx,
            command: routed.command,
            text: routed.text,
            prefix: `${p}group `, // taake madad plugin show ke taur par ".group welcome on"
            example: (usage) => reply(`Format: ${p}group ${routed.command} ${usage}`)
        })
    }

    try {
        const meta = await getMeta(sock, jid, true)

        if (sub === 'info') {
            const admins = meta.participants.filter(x => x.admin)
            return reply(
`╭─▣「 *INFO Group* 」▣─╮
┃ ✦ Naam      : ${meta.subject}
┃ ✦ ID        : ${meta.id}
┃ ✦ Banaya gaya    : ${formatWib(meta.creation * 1000)}
┃ ✦ Creator : ${meta.owner ? `@${memberId(meta.owner)}` : '-'}
┃ ✦ Member    : ${meta.participants.length}
┃ ✦ Admin     : ${admins.length}
┃ ✦ Chat      : ${meta.announce ? 'sirf admin' : 'tamam member'}
┃ ✦ Edit info : ${meta.restrict ? 'sirf admin' : 'tamam member'}
┃ ✦ Paigham temporary : ${meta.ephemeralDuration ? `${meta.ephemeralDuration / 86400} Day` : 'Dead'}
╰─────────────➤

*Tafseel*
${meta.desc || '-'}`,
                { mentions: meta.owner ? [meta.owner] : [] }
            )
        }

        // sab sub-command is ke ilawa info sirf admin group / owner
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        if (!botIsAdmin(sock, meta) && !m.fromMe) return reply('Jadikan bot admin pehle taake command ye sakta hai istemal hota hai.')

        if (sub === 'open') {
            await sock.groupSettingUpdate(jid, 'not_announcement')
            return reply('🔓 Group opened, sab member sakta hai chat.')
        }
        if (sub === 'close') {
            await sock.groupSettingUpdate(jid, 'announcement')
            return reply('🔒 Group closed, sirf admin jo sakta hai chat.')
        }
        if (sub === 'lock') {
            await sock.groupSettingUpdate(jid, 'locked')
            return reply('🔒 Info group locked hai, sirf admin jo sakta hai change naam, tafseel, aur Photo.')
        }
        if (sub === 'unlock') {
            await sock.groupSettingUpdate(jid, 'unlocked')
            return reply('🔓 Info group opened, sab member sakta hai change naam, tafseel, aur Photo.')
        }

        if (sub === 'name') {
            if (!arg) return reply(`Naam group abhi nahi filled.\n\nMisaal: ${p}group name Naam Group Naya`)
            await sock.groupUpdateSubject(jid, arg.slice(0, 100))
            return reply('Naam group kamyab tabdeel kiya gaya.')
        }
        if (sub === 'desc') {
            if (!arg) return reply(`Tafseel abhi nahi filled.\n\nMisaal: ${p}group desc Qawaneen group...\n(type karein "delete karein" ke liye emptying)`)
            await sock.groupUpdateDescription(jid, arg.toLowerCase() === 'hapus' ? '' : arg)
            return reply('Tafseel group kamyab tabdeel kiya gaya.')
        }

        if (sub === 'link') {
            const code = await sock.groupInviteCode(jid)
            return reply(`https://chat.whatsapp.com/${code}`)
        }
        if (sub === 'revoke') {
            const code = await sock.groupRevokeInvite(jid)
            return reply(`Link group kamyab direset.\n\nhttps://chat.whatsapp.com/${code}`)
        }

        if (sub === 'add') {
            let numbers = [...new Set((arg.match(/\d{8,15}/g) || []).map(n => n.replace(/^0/, '62')))]
            if (!numbers.length && m.quoted?.sender) numbers = [memberId(m.quoted.sender)]
            if (!numbers.length) return reply(`Nomornya abhi nahi filled.\n\nMisaal: ${p}group add 628123456789`)

            const res = await sock.groupParticipantsUpdate(jid, numbers.map(n => `${n}@s.whatsapp.net`), 'add')
            const lines = []
            for (const r of res || []) {
                const status = Number(r.status)
                lines.push(`-▢ @${memberId(r.jid)} ${ADD_STATUS[status] || `code ${status}`}`)
                if (status === 403) {
                    try {
                        const code = await sock.groupInviteCode(jid)
                        await sock.sendMessage(r.jid, { text: `Aap invited Group mein *${meta.subject || 'Group'}*:\nhttps://chat.whatsapp.com/${code}` })
                    } catch {}
                }
            }
            return reply(`*▢ Add karein MEMBER*\n${lines.join('\n')}`, { mentions: (res || []).map(r => r.jid) })
        }

        // kick / promote / demote
        const action = ACTION[sub]
        const me = botMember(sock, meta)
        const targets = resolveTargets(m, arg, meta)
            .filter(x => x.id !== me?.id && !(action === 'remove' && x.admin === 'superadmin'))
        if (!targets.length) return reply(`Targetnya abhi nahi maujood hai.\n\nMisaal: ${p}group ${sub} @user (ya reply pesannya)`)

        await sock.groupParticipantsUpdate(jid, targets.map(x => x.id), action)
        return reply(
            targets.map(x => `-▢ @${memberId(x.id)} ${DONE[action]}`).join('\n'),
            { mentions: targets.map(x => x.id) }
        )
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['group']
handler.tags = ['group']
handler.group = true

export default handler
