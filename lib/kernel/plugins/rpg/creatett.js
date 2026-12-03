// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { text, usedPrefix, command }) => {
    let who = m.sender;
    const user = global.kdb.data.users[who];

    if (user.tiktok && user.tiktok.username) {
        return m.reply('❌ Aap ho chuka rakhta hai Account TikTok! Istemal karein command *.akuntt* ke liye dekh raha hai Profile Aap.');
    }

    if (!text) {
        return m.reply(`❗ Naam user nahi ijazat khali.\nUse karein misaal: *${usedPrefix + command} NamaTikTok*`);
    }

    user.tiktok = {
        username: text.trim(),
        followers: 0,
        following: 0,
        likes: 0,
        posts: 0,
        views: 0,
        live: false,
        lastLive: 0,
    };

    m.reply(`
🎉 **Account TikTok Kamyab Banaya gaya!**

👤 Username: ${user.tiktok.username}
👥 Followers: 0
❤️ Likes: 0
🎥 Views: 0
📁 Posts: 0
`);
};

handler.help = ['creatett <username>'];
handler.tags = ['rpg']
handler.command = /^(creatett)$/i;

export default adapt(handler, { category: 'rpg' })
