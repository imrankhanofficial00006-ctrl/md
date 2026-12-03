// cr: Abdul MD
import { adapt, clockString } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, usedPrefix }) => {
    let user = global.kdb.data.users[m.sender];
    let __timers = new Date() - user.lastnebang;
    let penebang = conn.getName(m.sender);

    if (user.axe < 1) return m.reply('Aap abhi nahi rakhta hai Axe');
    if (user.stamina < 20) return m.reply(`Stamina Aap Nahi Sirf\nPlease Fill karein Stamina Aap Ke sath *${usedPrefix}eat`);
    if (__timers < 10800000) return m.reply(`Aap Abhi bhi Kelelahan\nPlease Intezar karein ${clockString(10800000 - __timers)} Dobara`);

    let hmsil1 = Math.floor(Math.random() * 300);
    let hmsil2 = Math.floor(Math.random() * 3000);
    let hmsil3 = Math.floor(Math.random() * 300);

    let jln = `
🚶⬛⬛⬛⬛⬛⬛⬛⬛⬛
⬛⬜⬜⬜⬛⬜⬜⬜⬛⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
🌳🏘️🌳🌳  🌳 🏘️ 🌳🌳🌳

${penebang} 
Talash kar raha Area....
`;

    let jln2 = `
⬛⬛⬛⬛⬛⬛🚶⬛⬛⬛
⬛⬜⬜⬜⬛⬜⬜⬜⬛⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
🌳🏘️🌳🌳  🌳 🏘️ 🌳🌳🌳

${penebang} 
Taqreeban Pahunch gaya....
`;

    let jln3 = `
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
⬛⬜⬜⬜⬛⬜⬜⬜⬛⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛🚶
🌳🏘️🌳🌳  🌳 🏘️ 🌳🌳🌳

${penebang} 
Shuru karein Menebang....
`;

    let jln4 = `
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
⬛⬜⬜⬜⬛⬜⬜⬜⬛⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
🏘️ 🏘️ 🚶

${penebang}
Received Nateeja....
`;

    let hsl = `
*Nateeja Nebang ${penebang}*

Wood: ${hmsil1}
Paise: ${hmsil2}
Exp: ${hmsil3}
 
 Stamina Aap Kam ho gaya -20
`;

    user.axedurability -= 5;
    user.stamina -= 20;
    user.money += hmsil2;
    user.wood += hmsil1;
    user.exp += hmsil3;

    const { key } = await m.reply(`${penebang} Talash kar raha Area Nebang.....`);

    setTimeout(() => {
        m.reply(hsl);
    }, 27000);

    setTimeout(() => {
        m.edit(jln4, key);
    }, 25000);

    setTimeout(() => {
        m.edit(jln3, key);
    }, 20000);

    setTimeout(() => {
        m.edit(jln2, key);
    }, 15000);

    setTimeout(() => {
        m.edit(jln, key);
    }, 10000);

    user.lastnebang = Date.now();
};
handler.help = ['rpg-nebang']
handler.tags = ['rpg']
handler.command = ['rpg-nebang']
handler.group = true;
export default adapt(handler, { category: 'rpg' })
