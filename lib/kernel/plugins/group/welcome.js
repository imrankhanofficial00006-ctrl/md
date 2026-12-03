// cr: Abdul MD
import { getGroupSetting, updateGroupSetting, isGroupAdmin, formatGroupText } from '../../lib/platform/wa.js'

const LABEL = { welcome: 'Welcome', goodbye: 'Goodbye' }

let handler = async (m, { sock, text, command, prefix, jid, sender, isOwner, isAdmin, reply }) => {
    if (!isOwner && !isAdmin) {
        isAdmin = await isGroupAdmin(sock, jid, sender, m.sender, m.key?.participant, m.key?.participantAlt, m.key?.participantPn)
    }
    if (!isOwner && !isAdmin) return reply(global.mess.admin)

    const raw = (text || '').trim()
    let type, sub, value

    if (command === 'setwelcome' || command === 'setgoodbye') {
        type = command === 'setwelcome' ? 'welcome' : 'goodbye'
        sub = 'set'
        value = raw
    } else {
        type = command
        const first = raw.split(/\s+/)[0] || ''
        sub = first.toLowerCase()
        value = raw.slice(first.length).trim()
    }

    const label = LABEL[type]
    const setting = getGroupSetting(jid)[type]

    if (['on', 'Active', 'enable'].includes(sub)) {
        updateGroupSetting(jid, type, { on: true })
        return reply(`Feature *${label}* Group mein ye kamyab enabled.`)
    }

    if (['off', 'Inactive', 'disable', 'mati'].includes(sub)) {
        updateGroupSetting(jid, type, { on: false })
        return reply(`Feature *${label}* Group mein ye kamyab turned OFF.`)
    }

    if (sub === 'set') {
        if (!value) {
            return reply(`Teksnya abhi nahi filled.\n\nMisaal:\n${prefix}${type} set Salam @user, Khush Aamdeed @group!\n\nVariable: @user @group @count @desc`)
        }
        updateGroupSetting(jid, type, { text: value })
        return reply(`Text *${label}* kamyab tabdeel kiya gaya.\n\n${value}\n\nKetik ${prefix}${type} test ke liye dekh raha hai example hasilnya.`)
    }

    if (sub === 'reset') {
        updateGroupSetting(jid, type, { text: undefined })
        return reply(`Text *${label}* returned ke default.`)
    }

    if (sub === 'test') {
        const preview = formatGroupText(setting.text, {
            user: `@${sender.split('@')[0]}`,
            group: (await sock.groupMetadata(jid).catch(() => null))?.subject || 'is Group',
            count: '1',
            desc: '-'
        })
        return sock.sendMessage(jid, { text: preview, mentions: [sender] }, { quoted: m })
    }

    return reply(
`╭─▣「 *${label.toUpperCase()} Group* 」▣─╮
│ Status : *${setting.on ? 'ON' : 'OFF'}*
│ Text   : ${setting.custom ? 'custom' : 'default'}
╰─────────────➤

${setting.text}

Perintah:
${prefix}${type} on
${prefix}${type} off
${prefix}${type} set <text>
${prefix}${type} reset
${prefix}${type} test

Variable text: @user @group @count @desc
Sirf owner ke liye hai aur admin group.`)
}

handler.command = ['welcome', 'goodbye', 'setgoodbye', 'setwelcome']
handler.tags = ['group']
handler.group = true

export default handler
