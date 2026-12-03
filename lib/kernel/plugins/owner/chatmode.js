// cr: Abdul MD
import { updateConfigValue } from '../../lib/core/file.js'

const ON = /^(on|1|true|aktif|nyala|hidup)$/i
const OFF = /^(off|0|false|mati|nonaktif)$/i
const flag = (v) => (v === true ? '✅ ON' : '❌ OFF')
const INFO = {
    pconly: 'sirf melayani *private chat* (Group mein bot chup)',
    gconly: 'sirf melayani *Group* (mein private chat bot chup)'
}

const status = (prefix) =>
    `*▢ MODE CHAT*\n\n` +
    `• PC Only : ${flag(global.pconly)}\n` +
    `• GC Only : ${flag(global.gconly)}\n\n` +
    `${prefix}pconly on/off\n${prefix}gconly on/off\n_Owner Fixed dilayani kahan pun._`

let handler = async (m, { command, text, prefix, reply }) => {
    if (command === 'chatmode') return reply(status(prefix))

    const other = command === 'pconly' ? 'gconly' : 'pconly'
    const arg = String(text || '').trim().split(/\s+/)[0] || ''

    if (!ON.test(arg) && !OFF.test(arg)) {
        return reply(`${status(prefix)}\n\nUse karein: *${prefix}${command} on* ya *${prefix}${command} off*`)
    }

    const on = ON.test(arg)
    if ((global[command] === true) === on) return reply(`･ﾟ✦ ${command} ho chuka ${on ? 'Active' : 'Inactive'}.`)

    global[command] = on // valid hai seedha
    let note = ''
    if (on && global[other] === true) {
        // dua-duanya on = bot nahi melayani kaun pun, toh jo doosra automatic turned OFF
        global[other] = false
        updateConfigValue(other, false)
        note = `\n${other} automatic turned OFF.`
    }
    const saved = updateConfigValue(command, on) // save karein ke config.js taake Fixed baad restart

    return reply(
        `･ﾟ✦ *${command}* ${on ? 'enabled' : 'turned OFF'}.` +
        (on ? `\nBot abhi ${INFO[command]}.` : '\nBot wapas melayani tamam jagah.') +
        note +
        (saved ? '' : '\n\n_Gagal save kar raha hai ke config.js, Settings wapas jaise semula ke baad restart._')
    )
}

handler.command = ['chatmode', 'gconly', 'pconly']
handler.help = ['chatmode pconly on/off', 'chatmode gconly on/off', 'chatmode']
handler.tags = ['owner']
handler.owner = true

export default handler
