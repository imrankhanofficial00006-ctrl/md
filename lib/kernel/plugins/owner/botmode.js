// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { updateConfigValue } from '../../lib/core/file.js'
import { botModeOn } from '../../lib/engine/plugins.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pluginsDir = path.join(__dirname, '../../plugins')

function listCategories() {
    try {
        return fs.readdirSync(pluginsDir, { withFileTypes: true })
            .filter(d => d.isDirectory())
            .map(d => d.name)
            .sort()
    } catch {
        return []
    }
}

let handler = async (m, { reply, text, prefix, command }) => {
    const arg = String(text || '').trim().toLowerCase()
    const current = botModeOn() || 'all'

    if (!arg) {
        const cats = listCategories()
        return reply(
            `･ﾟ✦ *MODE BOT*\n\n` +
            `Mode waqt ye: *${current}*\n` +
            (current !== 'all'
                ? `Is ke ilawa owner, sirf category *${current}* jo sakta hai istemal hota hai & kelihatan.\n\n`
                : `Sab category on ke liye sab shakhs.\n\n`) +
            `*Istemal ka tareeqa:*\n` +
            `${prefix}${command} <category>  — on karein mode sirf category wo\n` +
            `${prefix}${command} all — band karein mode, back normal\n\n` +
            `*Category Available:*\n${cats.map(c => `• ${c}`).join('\n')}`
        )
    }

    if (arg === 'all' || arg === 'off' || arg === 'normal') {
        updateConfigValue('botMode', 'all')
        global.botMode = 'all'
        return reply('･ﾟ✦ Mode bot returned ke *all* (sab category on ke liye sab shakhs).')
    }

    const cats = listCategories()
    if (!cats.includes(arg)) {
        return reply(
            `Category *${arg}* nahi mila.\n\n` +
            `Category Available:\n${cats.map(c => `• ${c}`).join('\n')}`
        )
    }

    updateConfigValue('botMode', arg)
    global.botMode = arg
    return reply(
        `･ﾟ✦ Mode bot tabdeel kiya gaya ke *${arg}*.\n\n` +
        `Is ke ilawa owner, abhi sirf command/menu category *${arg}* jo sakta hai istemal hota hai aur kelihatan.\n` +
        `Type karein ${prefix}${command} all banayein balikin ke normal.`
    )
}

handler.command = ['botmode', 'setmode']
handler.help = ['botmode', 'botmode <kategori>', 'botmode all']
handler.tags = ['owner']
handler.owner = true

export default handler
