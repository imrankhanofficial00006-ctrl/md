// cr: Abdul MD
import { getMeta } from '../../lib/platform/wa.js'
import { updateConfigValue } from '../../lib/core/file.js'
import { isGroupbotOn, isGroupAllowed, setGroupAllowed, listAllowedGroups } from '../../lib/core/data.js'

const GROUP_LINK = /chat\.whatsapp\.com\/([0-9A-Za-z]+)/i
const GROUP_JID = /^[\d-]+@g\.us$/

// id / link group -> { jid, name }
async function resolveGroup(sock, tok) {
    if (GROUP_JID.test(tok)) {
        const meta = await getMeta(sock, tok).catch(() => null)
        return { jid: tok, name: meta?.subject || '' }
    }
    const info = await sock.groupGetInviteInfo(tok.match(GROUP_LINK)[1])
    return { jid: info.id, name: info.subject || '' }
}

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    const p = prefix || '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()
    const rest = args.slice(1)
    const list = listAllowedGroups().sort((a, b) => a.at - b.at)

    const status = () => `Status: ${isGroupbotOn() ? '✅ ON' : '❌ OFF'}\nGroup Registered: *${list.length}*`

    try {
        if (!sub) {
            return reply(
                `*▢ GRUPBOT (WHITELIST Group)*\n${status()}\n\n` +
                `${p}grupbot on / off\n` +
                `${p}grupbot add [id|link]  (khali = group ye)\n` +
                `${p}grupbot del [id|link|no]\n` +
                `${p}grupbot list\n\n` +
                `Agar ON: sirf group mein list jo dilayani, aur sab member group wo ijazat istemal karein bot agarche mode self. Group doosra diabaikan (owner Fixed sakta hai).`
            )
        }

        if (/^(on|aktif|1|true|off|mati|nonaktif|0|false)$/.test(sub)) {
            const on = /^(on|aktif|1|true)$/.test(sub)
            if (isGroupbotOn() === on) return reply(`･ﾟ✦ grupbot ho chuka ${on ? 'Active' : 'Inactive'}.`)
            global.grupbot = on
            const saved = updateConfigValue('grupbot', on)
            return reply(
                `･ﾟ✦ grupbot ${on ? 'enabled' : 'turned OFF'}.` +
                (on
                    ? `\n⚠️ Abhi bot sirf melayani group di list (${list.length} group). Add karein group ke sath ${p}grupbot add Group mein Destination.`
                    : '\nBot wapas following mode self / public normal.') +
                (saved ? '' : '\n\n_Gagal save kar raha hai ke config.js, Settings wapas jaise semula ke baad restart._')
            )
        }

        if (sub === 'list' || sub === 'daftar') {
            if (!list.length) return reply(`･ﾟ✦ Abhi nahi maujood hai group di list.\n${status()}\n\nAdd karein ke sath ${p}grupbot add Group mein Destination.`)
            return reply(
                `*▢ List GRUPBOT*\n${status()}\n\n` +
                list.map((g, i) => `${i + 1}. *${g.name || '(baghair Name)'}*\n   ${g.jid}`).join('\n') +
                `\n\nHapus: ${p}grupbot del <no>`
            )
        }

        if (sub === 'add' || sub === 'tambah') {
            let target = { jid, name: '' }
            if (rest[0]) target = await resolveGroup(sock, rest[0]).catch(() => null)
            else if (!m.isGroup) return reply(`Istemal karein di mein group, ya sertakan id / link group.\nMisaal: ${p}grupbot add https://chat.whatsapp.com/xxxx`)
            if (!target || !GROUP_JID.test(target.jid)) return reply('Group nahi mila. Make sure karein id (xxx@g.us) ya link group sahi.')
            if (!target.name && m.isGroup && target.jid === jid) target.name = (await getMeta(sock, jid).catch(() => null))?.subject || ''
            if (isGroupAllowed(target.jid)) return reply(`Group${target.name ? ` *${target.name}*` : ''} ho chuka maujood hai di list.\n${target.jid}`)
            setGroupAllowed(target.jid, true, target.name, m.sender)
            return reply(
                `✅ Group${target.name ? ` *${target.name}*` : ''} shamil kiya gaya ke list.\n${target.jid}\n\n` +
                (isGroupbotOn() ? 'Tamam Group Member ye abhi sakta use karta hai bot.' : `Feature abhi bhi OFF. On karein ke sath ${p}grupbot on`)
            )
        }

        if (sub === 'del' || sub === 'delete' || sub === 'hapus' || sub === 'remove') {
            let jidTarget = null
            if (rest[0]) {
                if (/^\d{1,3}$/.test(rest[0])) jidTarget = list[Number(rest[0]) - 1]?.jid
                else jidTarget = (await resolveGroup(sock, rest[0]).catch(() => null))?.jid
                if (!jidTarget) return reply(`Group nahi mila. Dekhein number ke sath ${p}grupbot list`)
            } else if (m.isGroup) jidTarget = jid
            else return reply(`Istemal karein di mein group, ya sertakan number / id / link group.\nMisaal: ${p}grupbot del 1`)
            if (!isGroupAllowed(jidTarget)) return reply('Group wo nahi maujood hai di list.')
            setGroupAllowed(jidTarget, false)
            return reply(`🗑 Group nikala gaya se list.\n${jidTarget}`)
        }

        return reply(`Command nahi known. Type karein ${p}grupbot ke liye madad.`)
    } catch (e) {
        return reply(`[ ! ] ${e?.message || e}`)
    }
}

handler.command = ['grupbot']
handler.tags = ['owner']
handler.help = ['grupbot on|off', 'grupbot add [id|link]', 'grupbot del [id|link|no]', 'grupbot list']
handler.owner = true

export default handler
