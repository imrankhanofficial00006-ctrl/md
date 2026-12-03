// cr: Abdul MD
import { setAfk, afkCleanReason } from '../../lib/engine/plugins.js'

// .afk -> AFK baghair Reason
// .afk chahte hain sleep -> AFK ke sath Reason
// Bhejein paigham kya sirf Group mein wo ke liye bahir niklein se AFK (checked mein handler.js ke zariye lib/engine/plugins.js).
// Status AFK Saved per group: AFK mein ek group nahi valid hai Group mein doosra.

let handler = async (m, { sock, text }) => {
    const reason = afkCleanReason(text)
    await setAfk(sock, m, reason)

    return sock.sendMessage(m.chat, {
        text: `╭─▣「 *Ho raha AFK* 」▣─╮\n` +
            `┃ 👤 @${String(m.sender).split('@')[0].split(':')[0]}\n` +
            `┃ 📝 Reason : ${reason || 'Baghair Reason'}\n` +
            `╰─────────────➤`,
        mentions: [m.sender]
    }, { quoted: m })
}

handler.command = ['afk']
handler.tags = ['group']
handler.group = true

export default handler
