// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

// .mutegc [Duration] — band karein group (sirf admin jo sakta hai bhejein paigham), automatic opened dobara baad Duration. .unmutegc — kholein abhi.

const mg = require('../../lib/mutegc.cjs')

let handler = async (m, { KUREZA, text, command, prefix, isCreator, Reply }) => {
    if (!m.isGroup) return Reply(global.mess?.group || 'Ye Feature sirf Group mein chal sakta hai.')
    if (!m.isAdmin && !isCreator) return Reply(global.mess?.admin || 'Ye Feature sirf Admin ke liye hai Group.')
    if (!m.isBotAdmin) return Reply(global.mess?.botAdmin || 'Jadikan bot admin pehle taake sakta setting Group.')

    const cmd = String(command).toLowerCase()

    if (cmd === 'unmutegc') {
        try {
            await KUREZA.groupSettingUpdate(m.chat, 'not_announcement')
            const was = mg.clear(m.chat)
            return Reply(was ? '🔊 *Mute Group stopped.* Tamam member sakta send kar raha hai Message dobara.' : '🔊 Group opened. Tamam member sakta send kar raha hai Message.')
        } catch (e) {
            return Reply(`❌ Nakaam open kar raha hai group: ${e.message}`)
        }
    }

    const arg = String(text || '').trim()
    let ms = 0
    if (arg) {
        ms = mg.parseDuration(arg)
        if (!ms) return Reply(`Duration ghalat hai.\nMisaal: ${prefix}mutegc 30m, ${prefix}mutegc 2h, ${prefix}mutegc 1d\nBaghair Duration = band karein pahunch gaya opened manual (${prefix}unmutegc).`)
        if (ms < 10e3 || ms > 30 * 864e5) return Reply('Duration Min 10 second aur Max 30 Day.')
    }

    try {
        await KUREZA.groupSettingUpdate(m.chat, 'announcement')
        mg.set(m.chat, ms ? Date.now() + ms : 0, m.sender)
        return Reply(ms
            ? `🔇 *Group mein-mute dauran ${mg.fmtDuration(ms)}.*\nSirf admin jo sakta hai bhej raha paigham. Group opened automatic baad waktunya khatam, ya type karein ${prefix}unmutegc.`
            : `🔇 *Group di-mute.*\nSirf admin jo sakta hai bhej raha paigham. Kholein ke sath ${prefix}unmutegc.`)
    } catch (e) {
        return Reply(`❌ Nakaam me-mute group: ${e.message}`)
    }
}

handler.command = ['mutegc', 'unmutegc']
handler.help = ['mutegc [durasi]', 'unmutegc']
handler.tags = ['group']

module.exports = handler
