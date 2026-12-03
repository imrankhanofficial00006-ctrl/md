// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { usedPrefix }) => {
    let user = global.kdb.data.users[m.sender];
    let ini_txt = `[ *STORAGE FRUIT Aap* ]\n\n`;
    ini_txt += `${user.pisang} Pisang\n`;
    ini_txt += `${user.anggur} Anggur\n`;
    ini_txt += `${user.mangga} Mangga\n`;
    ini_txt += `${user.jeruk} Jeruk\n`;
    ini_txt += `${user.apel} Apel\n\n`;
    ini_txt += `Type karein *${usedPrefix}bechein* Ke liye Selling.`;
    m.reply(ini_txt);
};

handler.help = ['listbuah']
handler.tags = ['rpg']
handler.command = ['rpg-buah']

export default adapt(handler, { category: 'rpg' })
