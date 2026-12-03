// cr: Abdul MD
import { getMeta } from '../../lib/platform/wa.js'
import { getOwners } from '../../lib/core/system.js'
import { resolveIds, phoneOf, pickTargetJid, digits, userOf, addDbOwner, delDbOwner, dbOwners } from '../../lib/core/data.js'

// .addowner @user | .addowner 628xxx | (reply) .addowner
// .delowner ...   | .listowner
// Owner izafi save hota hai database mein (nahi hai config.js). Owner mein config.js sirf sakta hai
// delete kiya gaya ke zariye config.js. addowner / delowner sirf ijazat istemal hota hai owner bunyadi (config.js)
// ya Account bot khud, taake owner izafi nahi sakta hai mengangkat owner doosra.

const configOwners = () => [...(Array.isArray(global.owners) ? global.owners : []), global.nomorbot].map(digits).filter(Boolean)

async function isRoot(sock, m, sender, meta) {
    if (m.fromMe && !sock.isJadiBot) return true // Account bot bunyadi; owner number jadibot nahi calculated
    const ids = await resolveIds(sock, [sender, m.key.participantAlt, m.key.participantPn], meta)
    return ids.some(i => configOwners().includes(i))
}

let handler = async (m, ctx) => {
    const { sock, text = '', command, jid, sender, reply, example } = ctx

    if (command === 'listowner') {
        const main = [...new Set(configOwners())]
        const extra = dbOwners()
        return reply(
            `*▢ Owner*\n\n*Bunyadi (config.js)*\n${main.map(n => `-▢ +${n}`).join('\n') || '-'}\n\n` +
            `*Izafi (.addowner)*\n${extra.map(n => `-▢ +${n}`).join('\n') || '-'}`
        )
    }

    const meta = m.isGroup ? await getMeta(sock, jid).catch(() => null) : null
    if (!(await isRoot(sock, m, sender, meta))) return reply('Sirf owner bunyadi (config.js) jo ijazat setting owner.')

    const target = pickTargetJid(m, text)
    if (!target) return example('@user (ya reply pesannya, ya 628xxx)')

    const phone = await phoneOf(sock, target, meta)
    if (!phone) return reply('Number shakhs ye nahi sakta hai read kiya gaya se mention. Type karein nomornya seedha, misaal: 628123456789')

    const mention = { mentions: [target] }

    if (command === 'addowner') {
        if (getOwners().map(digits).includes(phone)) return reply(`+${phone} ho chuka ban gaya owner.`)
        addDbOwner(phone)
        return reply(`✅ +${phone} abhi owner.\nActive baghair restart aur Saved database mein.`, mention)
    }

    // delowner
    if (configOwners().includes(phone)) return reply(`+${phone} owner bunyadi se config.js. Delete karein ke zariye config.js, nahi hai ke zariye command.`)
    if (!delDbOwner(phone)) return reply(`+${phone} nahi hai owner izafi.`)

    // cabut bhi LID jo ho chuka Saved, agar nahi wo Fixed recognized ke taur par owner pahunch gaya restart
    const lids = new Set([target.endsWith('@lid') ? userOf(target) : null])
    try {
        const lid = await sock.signalRepository?.lidMapping?.getLIDForPN?.(`${phone}@s.whatsapp.net`)
        if (lid) lids.add(userOf(lid))
    } catch {}
    global.lidowners = (global.lidowners || []).filter(l => !lids.has(l))

    return reply(`✅ +${phone} nahi hai owner dobara.`, mention)
}

handler.command = ['addowner', 'delowner', 'listowner']
handler.tags = ['owner']
handler.owner = true

export default handler
