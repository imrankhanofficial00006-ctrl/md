// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, command, args, usedPrefix }) => {
    let user = global.kdb.data.users[m.sender];

    try {
        if (command === 'createakun') {
            if (args.length === 0) {
                return m.reply("Meherbani kar ke enter karein Name Account YouTube Aap.\nExample: .createakun Ponta Yete");
            }

            // Merging sab argumen ban gaya ek string (naam Account YouTube)
            let youtubeAccountName = args.join(' ');

            // Set naam Account YouTube ke liye user
            user.youtube_account = youtubeAccountName;
            m.reply(`Account YouTube Aap ho chuka kamyab banaya gaya/diedit\nchannel: ${youtubeAccountName}`);
        } else if (/live/i.test(command) && args[0] === 'youtuber') {
            // Check karein kya user rakhta hai Account YouTube
            if (!user.youtube_account) {
                return m.reply("Account banayein pehle\nType karein: .createakun");
            }

            // Code eksisting ke liye command 'live youtuber'
            // ...
        } else {
            return await m.reply("Command nahi recognized.\n*.akunyt*\n> ᴜɴᴛᴜᴋ ᴍᴇɴɢᴇᴄᴇᴋ ᴀᴋᴜɴ ʏᴏᴜᴛᴜʙᴇ ᴀɴᴅᴀ\n*.live [Title live]*\n> ᴜɴᴛᴜᴋ ᴍᴇᴍᴜʟᴀɪ ᴀᴋᴛɪᴠɪᴛᴀs ʟɪᴠᴇ sᴛʀᴇᴀᴍɪɴɢ.");
        }
    } catch (err) {
        m.reply("Error\n\n\n" + err.stack);
    }
};

// Metadata
handler.help = ['createakunyt createakun']
handler.tags = ['rpg']
handler.command = ['createakunyt', 'createakun']
handler.as = 'createakun'
handler.register = true;
handler.group = true;

export default adapt(handler, { category: 'rpg' })
