// cr: Abdul MD
// .autodl on|off -> on karein / band karein auto-download chat mein ye.
// Agar on, sirf bhejein link TikTok / Instagram / YouTube / Facebook / Twitter(X), bot seedha mengunduhnya
// baghair command. Group mein sirf admin/owner jo sakta hai setting; mein private chat kaun sirf (ke liye chat- khud).
import { saveDB } from '../../lib/core/system.js'

const ON = /^(on|1|true|aktif|nyala)$/i
const OFF = /^(off|0|false|mati|nonaktif)$/i

let handler = async (m, { text, jid, prefix, isAdmin, isOwner, reply }) => {
    const cfg = (global.kdb.groups ||= {})
    const chat = (cfg[jid] ||= {})
    const arg = String(text || '').trim().split(/\s+/)[0]

    if (!ON.test(arg) && !OFF.test(arg)) {
        return reply(
            `*▢ AUTO DOWNLOAD*\nStatus chat ye: ${chat.autodl ? '✅ ON' : '❌ OFF'}\n\n` +
            `${prefix}autodl on → link automatic downloaded\n${prefix}autodl off\n\n` +
            `Supporting: TikTok, Instagram, YouTube, Facebook, Twitter/X.`
        )
    }
    if (m.isGroup && !isAdmin && !isOwner) return reply(global.mess.admin)

    const on = ON.test(arg)
    chat.autodl = on
    saveDB(global.kdb)
    return reply(on
        ? '✅ Auto-download *Active*. Send karein link TikTok / IG / YouTube / FB / X aur bot hoga mengunduhnya.'
        : '❌ Auto-download *turned OFF* chat mein ye.')
}

handler.command = ['autodl']
handler.help = ['autodl on/off']
handler.tags = ['download']

export default handler
