// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

// .bangc [id group] — ban group (bot chup Group mein wo) | .unbangc [id group] | .listbangc

const { isBanned, ban, unban, list } = require('../../lib/bangc.cjs')

const pickJid = (m, text) => {
    const raw = String(text || '').trim().split(/\s+/)[0] || ''
    if (/@g\.us$/.test(raw)) return raw
    if (/^\d{10,}-?\d*$/.test(raw)) return raw.includes('@') ? raw : `${raw}@g.us`
    return m.isGroup ? m.chat : ''
}

let handler = async (m, { KUREZA, text, command, prefix, isCreator, Reply }) => {
    if (!isCreator) return Reply('*Sirf Owner*')
    const cmd = String(command).toLowerCase()

    if (cmd === 'listbangc') {
        const d = list()
        const ids = Object.keys(d)
        if (!ids.length) return Reply('Maujood nahi hai Group jo mein-ban.')
        const lines = await Promise.all(ids.map(async (id, i) => {
            let name = d[id].name || ''
            if (!name) {
                try { name = (await KUREZA.groupMetadata(id)).subject } catch {}
            }
            return `${i + 1}. ${name || '(Name nahi known)'}\n   ${id}`
        }))
        return Reply(`*List Group Di-ban (${ids.length})*\n\n${lines.join('\n')}`)
    }

    const jid = pickJid(m, text)
    if (!jid) return Reply(`Istemal karein di mein group, ya sertakan ID group.\nMisaal: ${prefix}${cmd} 1203630000000000@g.us`)

    if (cmd === 'unbangc') {
        return Reply(unban(jid) ? `✅ Group di-unban:\n${jid}` : 'Is Group nahi ho raha mein-ban.')
    }

    // bangc
    let name = ''
    try { name = (await KUREZA.groupMetadata(jid)).subject } catch {}
    if (isBanned(jid)) return Reply('Is Group ho chuka mein-ban.')
    ban(jid, { name })
    return Reply(`🚫 Group di-ban${name ? `: *${name}*` : ''}\n${jid}\n\nBot nahi hoga merespons command Group mein ye (siwaye se owner). Unban: ${prefix}unbangc${m.isGroup && jid === m.chat ? '' : ' ' + jid}`)
}

handler.command = ['bangc', 'unbangc', 'listbangc']
handler.help = ['bangc [id grup]', 'unbangc [id Group]', 'listbangc']
handler.tags = ['owner']
handler.owner = true

module.exports = handler
