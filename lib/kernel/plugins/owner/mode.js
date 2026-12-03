// cr: Abdul MD
import { updateConfigValue } from '../../lib/core/file.js'

// Mode bot dipisah per platform: WhatsApp (global.public) aur Telegram (global.publicTelegram).
//   .mode -> dekhein mode doosra platform
//   .public [wa|tg|all] -> sab shakhs sakta hai use karta hai bot
//   .self [wa|tg|all] -> sirf owner (aur Account bot khud mein WhatsApp)
// Baghair argumen, jo tabdeel kiya gaya hai platform jagah command executed.
const label = (isPublic) => (isPublic ? 'Public' : 'Self')
const NAME = { whatsapp: 'WhatsApp', telegram: 'Telegram' }
const KEY = { whatsapp: 'public', telegram: 'publicTelegram' }

const ALIAS = {
    wa: ['whatsapp'], whatsapp: ['whatsapp'],
    tg: ['telegram'], tele: ['telegram'], telegram: ['telegram'],
    all: ['whatsapp', 'telegram'], semua: ['whatsapp', 'telegram'], both: ['whatsapp', 'telegram']
}

let handler = async (m, { sock, reply, command, prefix, text }) => {
    const here = sock?.platform === 'telegram' ? 'telegram' : 'whatsapp'
    const status = () =>
        `- WhatsApp : *${label(global.isPublic('whatsapp'))}*\n- Telegram : *${label(global.isPublic('telegram'))}*`

    if (command === 'mode') {
        return reply(
            `･ﾟ✦ Mode bot waqt ye:\n${status()}\n\n` +
            `${prefix}public [wa|tg|all] : sab shakhs sakta hai istemal karein bot\n` +
            `${prefix}self [wa|tg|all] : sirf owner\n\n` +
            `Baghair argumen, jo tabdeel kiya gaya ${NAME[here]} (platform ye).`
        )
    }

    const arg = String(text || '').trim().toLowerCase().split(/\s+/)[0]
    const targets = arg ? ALIAS[arg] : [here]
    if (!targets) return reply(`Platform nahi known. Chunein: wa, tg, ya all.\nMisaal: ${prefix}${command} tg`)

    const wantPublic = command === 'public'
    const changed = []
    let unsaved = false

    for (const p of targets) {
        if (global.isPublic(p) === wantPublic) continue
        if (p === 'telegram') global.publicTelegram = wantPublic
        else global.public = wantPublic // valid hai seedha
        if (!updateConfigValue(KEY[p], wantPublic)) unsaved = true // save karein ke config.js
        changed.push(p)
    }

    if (!changed.length) {
        return reply(`･ﾟ✦ ${targets.map(p => NAME[p]).join(' & ')} ho chuka mein mode *${label(wantPublic)}*.\n\n${status()}`)
    }

    await reply(
        `･ﾟ✦ Mode ${changed.map(p => NAME[p]).join(' & ')} tabdeel kiya gaya ke *${label(wantPublic)}*.\n\n${status()}\n\n` +
        (wantPublic
            ? 'Tamam log mein platform wo abhi sakta use karta hai bot. Command owner/premium/admin Fixed Locked.'
            : 'Mein platform wo abhi sirf owner jo dilayani.') +
        (unsaved ? '\n\n_Gagal save kar raha hai ke config.js, mode hoga wapas jaise semula ke baad restart._' : '')
    )
}

handler.command = ['mode', 'public', 'self']
handler.help = ['mode', 'public [wa|tg|all]', 'self [wa|tg|all]']
handler.tags = ['owner']
handler.owner = true

export default handler
