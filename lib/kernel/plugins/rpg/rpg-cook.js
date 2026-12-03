// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args }) => {
    try {
        let user = global.kdb.data.users[m.sender];
        let type = (args[0] || '').toLowerCase();
        let count = args[1] ? Math.min(5, Math.max(1, parseInt(args[1]))) : 1;

        const menu = `
▧ Ayambakar → 2 Chicken + 1 Coal
▧ Ayamgoreng → 2 Chicken + 1 Coal
▧ Oporayam → 2 Chicken + 1 Coal
▧ Gulaiayam → 2 Chicken + 1 Coal

▧ Steak → 2 Cow + 1 Coal
▧ Rendang → 2 Cow + 1 Coal

▧ Babipanggang → 2 Pig + 1 Coal

▧ Ikanbakar → 2 Fish + 1 Coal
▧ Lelebakar → 2 Lele + 1 Coal
▧ Nilabakar → 2 Nila + 1 Coal
▧ Bawalbakar → 2 Bawal + 1 Coal
▧ Udangbakar → 2 Shrimp + 1 Coal
▧ Pausbakar → 2 Whale + 1 Coal
▧ Kepitingbakar → 2 Crab + 1 Coal
 `;

        let bahan, result;

        switch (type) {
            case 'ayambakar':
            case 'ayamgoreng':
            case 'oporayam':
            case 'gulaiayam':
                bahan = 'Chicken';
                result = type;
                break;

            case 'steak':
            case 'rendang':
                bahan = 'Cow';
                result = type;
                break;

            case 'babipanggang':
                bahan = 'Pig';
                result = type;
                break;

            case 'ikanbakar':
                bahan = 'Fish';
                result = type;
                break;

            case 'lelebakar':
                bahan = 'lele';
                result = type;
                break;

            case 'nilabakar':
                bahan = 'nila';
                result = type;
                break;

            case 'bawalbakar':
                bahan = 'bawal';
                result = type;
                break;

            case 'udangbakar':
                bahan = 'Shrimp';
                result = type;
                break;

            case 'pausbakar':
                bahan = 'Whale';
                result = type;
                break;

            case 'kepitingbakar':
                bahan = 'Crab';
                result = type;
                break;

            default:
                return conn.reply(m.chat, menu, m);
        }

        if (user[bahan] < count * 2 || user.coal < count) return m.reply(`❗ Material nahi sirf\nZaroorat hai: *${2 * count} ${bahan}* aur *${count} coal*`);

        user[bahan] -= count * 2;
        user.coal -= count;

        user[result] += count;

        m.reply(m.chat, `✅ Kamyab cooking *${count} ${type}* 🍽️`, m);
    } catch (e) {
        console.log(e);
        m.reply('Error');
    }
};

handler.help = ['rpg-cook']
handler.tags = ['rpg']
handler.command = ['rpg-cook']
handler.group = true;

export default adapt(handler, { category: 'rpg' })
