// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, command, args, usedPrefix }) => {
    let user = global.kdb.data.users[m.sender];
    const tag = '@' + m.sender.split`@`[0]
    let playButton = global.kdb.data.users[m.sender].playButton;
    const formattedSubscribers = new Intl.NumberFormat().format(user.subscribers)
    const formattedViewers = new Intl.NumberFormat().format(user.viewers)
    const formattedLike = new Intl.NumberFormat().format(user.like)

    try {
        if (command === 'akunyt') {
            if (!user.youtube_account) {
                return conn.reply(m.chat, `Hey Aap Iya Aap ${tag} Banayein Account pehle\nType karein: .createakun`, m);
            } else {
                return conn.reply(m.chat, `📈 Account YouTube Aap 📉\n
🧑🏻‍💻 *Streamer:* ${user.registered ? tag : conn.getName(m.sender)}
🌐 *Channel:*   ${user.youtube_account}
👥 *Subscribers:*   ${formattedSubscribers}
🪬 *Viewers:*   ${formattedViewers}
👍🏻 *Like:*   ${formattedLike}

⬜ *Silver PlayButton:*   ${playButton < 1 ? '❎' : '' || playButton >= 1 ? '✅' : ''}
🟧 *Gold PlayButton:*   ${playButton < 2 ? '❎' : '' || playButton >= 2 ? '✅' : ''}
💎 *Diamond PlayButton:*   ${playButton < 3 ? '❎' : '' || playButton >= 3 ? '✅' : ''}`, m)
            }
        } else if (/live/i.test(command) && args[0] === 'youtuber') {
            // Check if user has a YouTube account
            if (!user.youtube_account) {
                return conn.reply(m.chat, `Hey Aap Iya Aap ${tag} Banayein Account pehle\nType karein: .createakun`, m);
            }

            // Existing code for the 'live youtuber' command
            // ...
        } else {
            return await m.reply("Command nahi recognized.\n*.akunyt*\n> ᴜɴᴛᴜᴋ ᴍᴇɴɢᴇᴄᴇᴋ ᴀᴋᴜɴ ʏᴏᴜᴛᴜʙᴇ ᴀɴᴅᴀ\n*.live [Title live]*\n> ᴜɴᴛᴜᴋ ᴍᴇᴍᴜʟᴀɪ ᴀᴋᴛɪᴠɪᴛᴀs ʟɪᴠᴇ sᴛʀᴇᴀᴍɪɴɢ.");
        }
    } catch (err) {
        m.reply("Error\n\n\n" + err.stack);
    }
};

handler.help = ['akunyt'];
handler.tags = ['rpg']
handler.command = /^(akunyt)$/i;
handler.register = true;
handler.group = true;

export default adapt(handler, { category: 'rpg' })
