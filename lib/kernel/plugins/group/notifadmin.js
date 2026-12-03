// cr: Abdul MD
import { getGroupSetting, updateGroupSetting, isGroupAdmin, formatGroupText } from '../../lib/platform/wa.js'

// Notification promote / demote admin group
// .notifpromote on|off|set <text>|reset|test
// .notifdemote  on|off|set <text>|reset|test
const LABEL = { notifpromote: 'Notif Promote', notifdemote: 'Notif Demote' }
const TYPE = { notifpromote: 'promote', notifdemote: 'demote' }

let handler = async (m, { sock, text, command, prefix, jid, sender, isOwner, isAdmin, reply }) => {
    if (!isOwner && !isAdmin) {
        isAdmin = await isGroupAdmin(sock, jid, sender, m.sender, m.key?.participant, m.key?.participantAlt, m.key?.participantPn)
    }
    if (!isOwner && !isAdmin) return reply(global.mess.admin)

    const type = TYPE[command]
    const label = LABEL[command]
    const raw = (text || '').trim()
    const first = raw.split(/\s+/)[0] || ''
    const sub = first.toLowerCase()
    const value = raw.slice(first.length).trim()
    const setting = getGroupSetting(jid)[type]

    if (['on', 'Active', 'enable'].includes(sub)) {
        updateGroupSetting(jid, type, { on: true })
        return reply(`*${label}* Group mein ye kamyab enabled.`)
    }
    if (['off', 'Inactive', 'disable', 'mati'].includes(sub)) {
        updateGroupSetting(jid, type, { on: false })
        return reply(`*${label}* Group mein ye kamyab turned OFF.`)
    }
    if (sub === 'set') {
        if (!value) return reply(`Teksnya abhi nahi filled.\n\nMisaal:\n${prefix}${command} set @user abhi toh admin mein @group, ki taraf se @author\n\nVariable: @user @author @group @count @desc`)
        updateGroupSetting(jid, type, { text: value })
        return reply(`Text *${label}* kamyab tabdeel kiya gaya.\n\n${value}\n\nKetik ${prefix}${command} test ke liye dekh raha hai example hasilnya.`)
    }
    if (sub === 'reset') {
        updateGroupSetting(jid, type, { text: undefined })
        return reply(`Text *${label}* returned ke default.`)
    }
    if (sub === 'test') {
        const meta = await sock.groupMetadata(jid).catch(() => null)
        const preview = formatGroupText(setting.text, {
            user: `@${sender.split('@')[0]}`,
            author: `@${sender.split('@')[0]}`,
            group: meta?.subject || 'is Group',
            count: meta?.participants?.length || '-',
            desc: meta?.desc
        })
        return sock.sendMessage(jid, { text: preview, mentions: [sender] }, { quoted: m })
    }

    return reply(
`╭─▣「 *${label.toUpperCase()}* 」▣─╮
│ Status : *${setting.on ? 'ON' : 'OFF'}*
│ Text   : ${setting.custom ? 'custom' : 'default'}
╰─────────────➤

${setting.text}

Perintah:
${prefix}${command} on
${prefix}${command} off
${prefix}${command} set <text>
${prefix}${command} reset
${prefix}${command} test

Variable text: @user @author @group @count @desc
Sirf owner ke liye hai aur admin group.`)
}

handler.command = ['notifpromote', 'notifdemote']
handler.tags = ['group']
handler.group = true

export default handler
