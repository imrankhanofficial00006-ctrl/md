// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const {
    addReseller,
    removeReseller,
    getReseller,
    listResellers,
    daysLeft,
    addSaldo
} = require('../../library/database/reseller.js');

const fallbackPrefix = typeof global.prefix === 'string' ? global.prefix : '.';

function normalizePhone(n) {
    n = String(n || '').replace(/\D/g, '');
    if (n.startsWith('0')) n = '62' + n.slice(1);
    if (!n.startsWith('62')) n = '62' + n;
    return n;
}

let handler = async (m, { KUREZA, command, text, isCreator, Reply }) => {
    const cmd = String(command || '').toLowerCase();

    if (cmd === 'addreseller') {
        if (!isCreator) return Reply('❌ Ye Feature sirf Owner ke liye hai!');
        if (!text || !text.includes('|')) {
            return Reply(
                `📝 *Add karein RESELLER*\n\n` +
                `Format: ${fallbackPrefix}addreseller number|din|balance\n` +
                `Misaal: ${fallbackPrefix}addreseller 628123456789|30|0\n\n` +
                `Ket: din = 0 matlab lifetime (nahi expired).`
            );
        }

        let [nomorRaw, hariRaw, saldoRaw] = text.split('|').map(v => (v || '').trim());
        const phone = normalizePhone(nomorRaw);
        const days = parseInt(hariRaw) || 0;
        const saldo = parseInt(saldoRaw) || 0;

        if (!phone || phone.length < 10) return Reply('❌ Number valid nahi hai.');

        const jid = `${phone}@s.whatsapp.net`;
        const result = addReseller(jid, { days, saldo, addedBy: m.sender });
        if (!result.ok) return Reply(`❌ ${result.msg}`);

        const masa = days > 0 ? `${days} Day` : 'Lifetime';
        return Reply(
            `✅ *RESELLER Shamil kiya gaya*\n\n` +
            `📱 Number: ${phone}\n` +
            `⏰ Period On: ${masa}\n` +
            `💰 Balance Start: ${saldo}`
        );
    }

    if (cmd === 'delreseller') {
        if (!isCreator) return Reply('❌ Ye Feature sirf Owner ke liye hai!');
        if (!text) return Reply(`Format: ${fallbackPrefix}delreseller 628xxxx`);

        const phone = normalizePhone(text.trim());
        const jid = `${phone}@s.whatsapp.net`;
        const result = removeReseller(jid);
        if (!result.ok) return Reply(`❌ ${result.msg}`);

        return Reply(`✅ Reseller ${phone} kamyab delete kiya gaya.`);
    }

    if (cmd === 'addsaldoreseller') {
        if (!isCreator) return Reply('❌ Ye Feature sirf Owner ke liye hai!');
        if (!text || !text.includes('|')) {
            return Reply(`Format: ${fallbackPrefix}addsaldoreseller number|Amount`);
        }
        let [nomorRaw, jumlahRaw] = text.split('|').map(v => (v || '').trim());
        const phone = normalizePhone(nomorRaw);
        const jid = `${phone}@s.whatsapp.net`;
        const jumlah = parseInt(jumlahRaw) || 0;

        const result = addSaldo(jid, jumlah);
        if (!result.ok) return Reply(`❌ ${result.msg}`);

        return Reply(`✅ Balance reseller ${phone} kamyab added.\n💰 Balance abhi: ${result.saldo}`);
    }

    if (cmd === 'listreseller') {
        if (!isCreator) return Reply('❌ Ye Feature sirf Owner ke liye hai!');
        const list = listResellers();
        if (!list.length) return Reply('📋 Abhi maujood nahi hai reseller Registered.');

        let teks = `╭─⬣「 List RESELLER 」⬣\n│\n`;
        let i = 0;
        for (const r of list) {
            const sisa = daysLeft(r.jid);
            const status = sisa === Infinity ? 'Lifetime' : (sisa > 0 ? `${sisa} din dobara` : 'Expired');
            teks += `├─ ${++i}. ${r.jid.split('@')[0]}\n`;
            teks += `│  ├─ ⏰ Status: ${status}\n`;
            teks += `│  ├─ 💰 Balance: ${r.quota?.saldo ?? 0}\n`;
            teks += `│  └─ 🖥️ Panel Banaya gaya: ${r.totalCreated || 0}\n`;
        }
        teks += `│\n╰─⬣`;
        return Reply(teks);
    }

    if (cmd === 'cekreseller') {
        const target = text ? `${normalizePhone(text.trim())}@s.whatsapp.net` : m.sender;
        const data = getReseller(target);
        if (!data) return Reply('❌ Number wo abhi registered nahi hai ke taur par reseller.');

        const sisa = daysLeft(target);
        const status = sisa === Infinity ? 'Lifetime' : (sisa > 0 ? `${sisa} din dobara` : 'Expired');

        return Reply(
            `╭─⬣「 STATUS RESELLER 」⬣\n│\n` +
            `├─ 📱 Number: ${target.split('@')[0]}\n` +
            `├─ ⏰ Status: ${status}\n` +
            `├─ 💰 Balance: ${data.quota?.saldo ?? 0}\n` +
            `└─ 🖥️ Total Panel Banaya gaya: ${data.totalCreated || 0}\n` +
            `╰─⬣`
        );
    }
};

handler.command = ['addreseller', 'delreseller', 'addsaldoreseller', 'listreseller', 'cekreseller'];
module.exports = handler;
