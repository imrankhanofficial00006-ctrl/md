// cr: Abdul MD
import { updateConfigValue } from '../../lib/core/file.js'

const MODES = {
    off: 'Phone dibiarkan (anti-call Dead).',
    tolak: 'Phone automatic rejected, penelepon diya gaya pata hai.',
    block: 'Phone rejected aur penelepon blocked.'
}
const ALIAS = { on: 'reject karein', reject: 'reject karein', nonaktif: 'off', mati: 'off', blokir: 'block' }

let handler = async (m, { text, prefix, reply }) => {
    const current = ['tolak', 'block'].includes(String(global.anticall).toLowerCase()) ? String(global.anticall).toLowerCase() : 'off'
    const arg = String(text || '').trim().toLowerCase().split(/\s+/)[0]
    const mode = ALIAS[arg] || arg

    if (!MODES[mode]) {
        return reply(
            `*▢ ANTI-CALL*\nStatus: *${current}*\n${MODES[current]}\n\n` +
            `${prefix}anticall off\n${prefix}anticall reject karein\n${prefix}anticall block`
        )
    }
    if (mode === current) return reply(`･ﾟ✦ Anti-call ho chuka *${mode}*.`)

    global.anticall = mode
    const saved = updateConfigValue('anticall', mode)
    return reply(`･ﾟ✦ Anti-call: *${mode}*\n${MODES[mode]}${saved ? '' : '\n\n_Gagal save kar raha hai ke config.js, Settings wapas jaise semula ke baad restart._'}`)
}

handler.command = ['anticall']
handler.help = ['anticall off/tolak/block']
handler.tags = ['owner']
handler.owner = true

export default handler
