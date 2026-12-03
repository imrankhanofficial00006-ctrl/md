// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * .setvvcmd — change karein/add karein Name Command pembuka view-once (diadaptasi se Abdul MD)
 */
const vvstore = require('../../lib/vvstore.cjs')

let handler = async (m, { isCreator, Reply, args, prefix }) => {
    if (!isCreator) return Reply(global.mess.owner)
    const raw = (args[0] || '').toLowerCase().replace(/^[.!#/]/, '')
    const cur = vvstore.vvName()
    if (!raw) {
        return Reply(
            `*VIEW-ONCE COMMAND*\n\nCommand default: ${vvstore.BUILTIN.map(c => '.' + c).join(' ')}\n` +
            `Name Extra: ${cur ? '.' + cur : '(abhi maujood nahi hai)'}\n\n` +
            `Ubah: ${prefix}setvvcmd <nama>\nDelete karein: ${prefix}setvvcmd reset\n\n` +
            `Contoh: ${prefix}setvvcmd save → phir reply view-once ke sath ${prefix}save`
        )
    }
    if (raw === 'reset' || raw === 'default') {
        vvstore.setVvName('')
        return Reply('✅ Name Extra deleted. Command default Fixed Road; Name purana stop recognized ke baad bot restart.')
    }
    if (!/^[a-z0-9]{2,20}$/.test(raw)) return Reply('❌ Name zaroori 2-20 Character Letter/Number, baghair space ke.')
    if (vvstore.BUILTIN.includes(raw)) return Reply(`ℹ️ .${raw} ho chuka Included Command default.`)

    let live = null
    try { live = require('../../kurezamd.js').validCommands } catch {}
    if (Array.isArray(live) && live.includes(raw) && raw !== cur) {
        return Reply(`❌ .${raw} ho chuka used Feature doosra. Select karein Name doosra.`)
    }
    vvstore.setVvName(raw)
    if (Array.isArray(live) && !live.includes(raw)) live.push(raw) // seedha Active baghair restart
    return Reply(`✅ Command view-once Extra: *.${raw}*\nReply Message bohot-dekhein ke sath .${raw}`)
}

handler.command = ['setvvcmd', 'setvv', 'vvcommand']
handler.help = ['setvvcmd <nama>']
handler.tags = ['owner']

module.exports = handler
