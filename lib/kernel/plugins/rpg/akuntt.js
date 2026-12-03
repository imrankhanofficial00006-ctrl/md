// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m) => {
    let who = m.sender;
    const user = global.kdb.data.users[who];

    if (!user.tiktok || !user.tiktok.username) {
        return m.reply('❌ Aap abhi nahi rakhta hai Account TikTok! Istemal karein command *.creatett <username>* ke liye bana raha Account.');
    }

    const { username, followers = 0, likes = 0, views = 0 } = user.tiktok;

    m.reply(`
📱 **Profile TikTok Aap** 📱

🔹 **Username**: ${username}
⭐ **Followers**: ${followers}
❤️ **Likes**: ${likes}
👁️ **Views**: ${views}

Istemal karein command *.livett <unwan>* ke liye start kar raha hai siaran seedha.
 `.trim());
};

handler.help = ['akuntt']
handler.tags = ['rpg']
handler.command = ['akuntt']

export default adapt(handler, { category: 'rpg' })
