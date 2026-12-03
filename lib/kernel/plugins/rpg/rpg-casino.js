// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let buatall = 1;
let handler = async (m, { conn, args, command, usedPrefix }) => {
    conn.casino = conn.casino ? conn.casino : {};
    if (m.chat in conn.casino) return m.reply('Abhi bhi Maujood hai Jo Kar raha hai Casino Yahan, Intezar karein Pahunch gaya Khatam!!');
    else conn.casino[m.chat] = true;
    if (args.length < 1) return conn.reply(m.chat, usedPrefix + command + ' <jumlah>\n' + usedPrefix + command + ' 1000', m);
    try {
        let randomaku = `${Math.floor(Math.random() * 101)}`.trim();
        let randomkamu = `${Math.floor(Math.random() * 81)}`.trim(); //hehe Taake Mushkil Jeet gaye :v
        let Aku = randomaku * 1;
        let Kamu = randomkamu * 1;
        let count = args[0];
        count = count ? (/all/i.test(count) ? Math.floor(global.kdb.data.users[m.sender].exp / buatall) : parseInt(count)) : args[0] ? parseInt(args[0]) : 1;
        count = Math.max(1, count);
        if (global.kdb.data.users[m.sender].exp >= count * 1) {
            global.kdb.data.users[m.sender].exp -= count * 1;
            if (Aku > Kamu) {
                let caption = `*C A S I N O*
  
*@${m.sender.split('@')[0]}*
┗┅⭑ ${Kamu} Point
*@${conn.user.jid.split('@')[0]}*
┗┅⭑ ${Aku} Point

*Haar gaye*
Aap Kehilangan ${count} Paise`.trim();
                conn.reply(m.chat, caption, m, { mentions: conn.parseMention(caption) });
            } else if (Aku < Kamu) {
                let caption = `*C A S I N O*
    
*@${m.sender.split('@')[0]}*
┗┅⭑ ${Kamu} Point
*@${conn.user.jid.split('@')[0]}*
┗┅⭑ ${Aku} Point

*Jeet gaye*
Aap Hasil kar raha hai ${count * 2} Paise`.trim();
                conn.reply(m.chat, caption, m, { mentions: conn.parseMention(caption) });
            } else {
                let caption = `*C A S I N O*
 
*@${m.sender.split('@')[0]}*
┗┅⭑ ${Kamu} Point
*@${conn.user.jid.split('@')[0]}*
┗┅⭑ ${Aku} Point

*Seri*
Aap Hasil kar raha hai ${count * 1}`.trim();
                conn.reply(m.chat, caption, m, { mentions: conn.parseMention(caption) });
            }
        } else conn.reply(m.chat, `Paise Aap Nahi Mencukupi Ke liye Casino Meherbani kar ke *.claim* Pehle!`.trim(), m);
    } catch (e) {
        console.log(e);
        m.reply('Error!!');
    } finally {
        delete conn.casino[m.chat];
    }
};
handler.help = ['rpg-casino']
handler.tags = ['rpg']
handler.command = ['rpg-casino']
handler.group = true;
export default adapt(handler, { category: 'rpg' })
