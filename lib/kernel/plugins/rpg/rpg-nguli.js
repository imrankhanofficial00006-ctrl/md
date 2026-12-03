// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m) => {
    if (new Date() - global.kdb.data.users[m.sender].lastnguli > 86400000) {
        global.kdb.data.users[m.sender].limit += 10;
        m.reply('_Selamat Aap Hasil kar raha hai +10 Limit_');
        global.kdb.data.users[m.sender].lastnguli = Date.now();
    } else m.reply('Aap Ho chuka Mengklaim Upah Nguli Din Ye');
};
handler.help = ['rpg-nguli']
handler.tags = ['rpg']
handler.command = ['rpg-nguli']
handler.group = true;

export default adapt(handler, { category: 'rpg' })
