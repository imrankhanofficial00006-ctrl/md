// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let confirm = {};

async function handler(m, { conn, args }) {
    if (m.sender in confirm) throw 'Aap abhi bhi kar raha hai judi, wait karein pahunch gaya complete!';

    try {
        let user = global.kdb.data.users[m.sender];
        let jumlah = args[0] && number(parseInt(args[0])) ? Math.max(parseInt(args[0]), 1) : /all/i.test(args[0]) ? Math.floor(user.money) : 1;

        if (user.money < jumlah) return m.reply('Paise aap nahi sirf!');

        confirm[m.sender] = {
            count: jumlah,
            timeout: setTimeout(() => {
                m.reply('Waqt khatam! Judi cancelled.');
                delete confirm[m.sender];
            }, 60_000),
        };

        conn.reply(m.chat, `Kya aap yaqeen chahte hain judi?\n\n*Bet:* ${jumlah}\nTime: 60 second\nReply karein *Iya* ke liye aage barhein, *Nahi* ke liye cancel.`, m);
    } catch (e) {
        console.error(e);
        if (m.sender in confirm) {
            clearTimeout(confirm[m.sender].timeout);
            delete confirm[m.sender];
        }
        m.reply('Koi error aa gaya hai (cancelled).');
    }
}

handler.before = async (m) => {
    if (!(m.sender in confirm)) return;
    if (m.isBaileys) return;

    let session = confirm[m.sender];
    let user = global.kdb.data.users[m.sender];
    let txt = (m.msg?.selectedDisplayText || m.text || '').trim().toLowerCase();

    // Jawab YA
    if (/^(iya|ya|y|yes)$/i.test(txt)) {
        clearTimeout(session.timeout);

        let taruhan = session.count;

        let bot = Math.ceil(Math.random() * 91);
        let kamu = Math.floor(Math.random() * 71);

        let status;
        let text;

        if (kamu > bot) {
            user.money += taruhan;
            status = 'Win';
            text = `Hasil kar raha hai Paise Sebesar *+${taruhan}*`;
        } else if (kamu < bot) {
            user.money -= taruhan;
            status = 'Lose';
            text = `Kehilangan Paise Sebesar *-${taruhan}*`;
        } else {
            let bonus = Math.floor(taruhan / 1.5);
            user.money += bonus;
            status = 'Seri';
            text = `Hasil kar raha hai Paise *+${bonus}*`;
        }

        m.reply(
            `
*Bot:*   ${bot}
*Aap:* ${kamu}

Aap *${status}*, Aap ${text}
            `.trim()
        );

        delete confirm[m.sender];
        return true;
    }

    // Jawab Nahi
    if (/^(tidak|n|no|ga|gak)$/i.test(txt)) {
        clearTimeout(session.timeout);
        delete confirm[m.sender];
        m.reply('Dibatalkan.');
        return true;
    }

    // Agar jawab diya lekin nahi hai "iya/nahi", abaikan
};

handler.help = ['rpg-bet']
handler.tags = ['rpg']
handler.command = ['rpg-bet']

export default adapt(handler, { category: 'rpg', customPrefix: /^(iya|ya|y|yes|tidak|n|no|ga|gak)$/i })

function number(x = 0) {
    x = parseInt(x);
    return !isNaN(x) && typeof x == 'number';
}
