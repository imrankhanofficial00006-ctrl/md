// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { text }) => {
    let who = m.sender;
    const user = global.kdb.data.users[who];

    if (!user.tiktok || !user.tiktok.username) {
        return m.reply('❌ Aap abhi nahi rakhta hai Account TikTok. Banayein Account pehle ke sath command *.creatett <username>*');
    }

    const cooldown = 2 * 60 * 1000;
    if (user.tiktok.cooldown && Date.now() - user.tiktok.cooldown < cooldown) {
        const remaining = Math.ceil((cooldown - (Date.now() - user.tiktok.cooldown)) / 1000);
        return m.reply(`⏳ Aap naya sirf kar raha hai live. Intezar karein ${remaining} second dobara ke liye live agla / Next.`);
    }

    const liveTitle = text || 'Live TikTok Mazedar!';
    const randomViews = Math.floor(Math.random() * 500) + 100;
    const randomLikes = Math.floor(Math.random() * 300) + 50;
    const randomFollowers = Math.floor(Math.random() * 50) + 10;

    user.tiktok.views += randomViews;
    user.tiktok.likes += randomLikes;
    user.tiktok.followers += randomFollowers;
    user.tiktok.cooldown = Date.now();

    m.reply(`
🎥 **Live TikTok Khatam!**
📢 **Unwan Live**: ${liveTitle}
👁️ **Views**: ${randomViews}
❤️ **Likes**: ${randomLikes}
⭐ **Followers Naya**: ${randomFollowers}

📌 Istemal karein command *.akuntt* ke liye dekh raha hai Profile Aap. Live agla / Next sakta hai kiya jata hai mein 2 minute.
 `.trim());

    setTimeout(() => {
        m.reply(`✅ Aap ho chuka sakta hai kar raha hai live TikTok dobara! Istemal karein command *.livett <unwan>* ke liye start kar raha hai.`);
    }, cooldown);
};

handler.help = ['livett <judul>'];
handler.tags = ['rpg']
handler.command = /^(livett)$/i;

export default adapt(handler, { category: 'rpg' })
