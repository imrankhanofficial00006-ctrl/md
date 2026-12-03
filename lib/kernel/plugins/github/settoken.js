// cr: Abdul MD
// .setghtoken <token>  -> save karein token GitHub ke config.js (owner)
import { updateConfigValue } from '../../lib/core/file.js'

let handler = async (m, { text, prefix, command, reply }) => {
    if (!text) {
        const t = global.tokengh
        const masked = t ? `${t.slice(0, 8)}...${t.slice(-4)}` : 'Abhi set nahi hua'
        return reply(`🔑 *GITHUB TOKEN SETTING*\n\n• Token waqt ye: \`${masked}\`\n\nMisaal:\n*${prefix}${command} ghp_xxxx...*`)
    }

    const token = text.trim().split(/\s+/)[0]
    global.tokengh = token
    const saved = updateConfigValue('tokengh', token)
    return reply(saved
        ? '✅ *Token GitHub Success! Save ho gaya* ke config.js aur Ready used.\n\n⚠️ Message delete karein jo contains token abhi thori der pehle taake nahi terbaca log doosra.'
        : '✅ Token Active mein memory, lekin Failed! Save nahi ho saka ke config.js.')
}

handler.command = ['settoken']
handler.help = ['settoken']
handler.tags = ['github']
handler.owner = true

export default handler
