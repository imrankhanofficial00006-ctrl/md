// cr: Abdul MD
// Info & ID group / channel WhatsApp (ke sath Button copy karein ID)
//   .cekid <link group WA>      -> info & ID group
//   .cekid <link channel WA>   -> info & ID channel
const GROUP_RE = /(?:https?:\/\/)?chat\.whatsapp\.com\/([0-9A-Za-z]+)/i
const CHANNEL_RE = /whatsapp\.com\/channel\/([0-9A-Za-z_-]+)/i

// bhejein text + Button copy karein ID; agar Button nakaam Sent, bhejein text normal
async function sendWithCopy(sock, m, jid, reply, text, label, code) {
    try {
        return await sock.sendButtons(jid, {
            text,
            footer: global.namebot || 'Abdul MD',
            buttons: [{ type: 'copy', text: label, code: String(code) }]
        }, { quoted: m })
    } catch (e) {
        console.error('[cekid] Button nakaam:', e?.message || e)
        return reply(text)
    }
}

async function groupInfo(sock, m, jid, reply, code) {
    try {
        const info = await sock.groupGetInviteInfo(code)
        const created = info.creation ? new Date(info.creation * 1000).toLocaleString('id-ID') : '-'
        const text = `
— INFO Group —

❀ Naam: ${info.subject}
❀ ID Group: ${info.id}
❀ Member: ${info.size || 0}
❀ Banaya gaya: ${created}
`.trim()
        return sendWithCopy(sock, m, jid, reply, text, 'Copy karein ID Group', info.id)
    } catch (e) {
        console.error(e)
        return reply('Nakaam fetch kar raha hai info group. Make sure karein link invite abhi bhi valid.')
    }
}

async function channelInfo(sock, m, jid, reply, code) {
    try {
        const result = await sock.newsletterMetadata('invite', code)
        const meta = result.thread_metadata || {}
        const created = meta.creation_time ? new Date(Number(meta.creation_time) * 1000).toLocaleString('id-ID') : '-'
        const text =
            `╭─▣「 *Maloomat CHANNEL* 」▣─╮\n` +
            `┃ ✦ Naam       : ${meta.name?.text || '-'}\n` +
            `┃ ✦ ID Channel : ${result.id}\n` +
            `┃ ✦ Subscriber : ${Number(meta.subscribers_count || 0).toLocaleString('id-ID')}\n` +
            `┃ ✦ Verifikasi : ${meta.verification || '-'}\n` +
            `┃ ✦ Status     : ${result.state?.type || '-'}\n` +
            `┃ ✦ Banaya gaya     : ${created}\n` +
            `╰─────────────➤`
        return sendWithCopy(sock, m, jid, reply, text, 'Copy karein ID Channel', result.id)
    } catch (e) {
        console.error(e)
        return reply('Nakaam fetch kar raha hai data channel.')
    }
}

let handler = async (m, { sock, text, reply, jid, prefix }) => {
    const input = String(text || '').trim()
    const chat = jid || m.chat
    if (!input) {
        return reply(
            `Link daalein group ya channel WhatsApp.\n\n` +
            `Misaal:\n${prefix}cekid https://chat.whatsapp.com/xxxx\n${prefix}cekid https://whatsapp.com/channel/xxxx`
        )
    }

    const ch = input.match(CHANNEL_RE)
    if (ch) return channelInfo(sock, m, chat, reply, ch[1])

    const gc = input.match(GROUP_RE)
    if (gc) return groupInfo(sock, m, chat, reply, gc[1])

    return reply('Link ghalat hai. Istemal karein link group (chat.whatsapp.com) ya channel (whatsapp.com/channel).')
}

handler.command = ['cekid']
handler.help = ['cekid <link>']
handler.tags = ['tools']

export default handler
