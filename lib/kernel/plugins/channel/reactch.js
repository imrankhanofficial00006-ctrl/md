// cr: Abdul MD
import fetch from 'node-fetch'

let handler = async (m, { text, prefix, command, reply }) => {
    const p = prefix || '.'
    const cmd = command || 'rch'

    if (!text) {
        return reply(`❌ *Format Ghalat!*\n\nMisaal:\n> ${p}${cmd} https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d/489 👍`)
    }

    const args = text.trim().split(/\s+/)
    const url = args[0]
    const reaction = args[1] || '👍'

    if (!url.includes('whatsapp.com/channel/')) {
        return reply('❌ URL zaroori hai berupa link paigham WhatsApp Channel jo valid.')
    }

    try {
        const api = `https://api-cloud.my.id/tools/rchv2?link=${encodeURIComponent(url)}&emoji=${encodeURIComponent(reaction)}`

        const res = await fetch(api)
        const json = await res.json()

        if (!json.status && json.status !== 200 && !json.success) {
            throw new Error(json.message || json.msg || 'Failed! Send nahi ho saka reaction.')
        }

        return reply(
            `✅ *Reaction kamyab bheja gaya!*\n\n` +
            `💬 Reaction : ${reaction}\n` +
            `📢 Channel : WhatsApp Channel\n` +
            `📝 Status : Kamyab bhej raha react ke paigham channel`
        )
    } catch (error) {
        console.error('[RCH ERROR]', error)
        return reply('❌ *FAILED*\n\n> ' + (error.message || error))
    }
}

handler.command = ['rch', 'reactch']
handler.help = ['rch <url pesan channel> <emoji>']
handler.tags = ['channel']

export default handler
