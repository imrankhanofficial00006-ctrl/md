// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

/*
 * Viu Premium (.viupremium, .viuprem, .viu) — sirf Premium / Owner
 */

const axios = require('axios');
const crypto = require('crypto');

const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36';
const VIU_API = 'https://viu.interflazz.my.id/?action=account';
const TIMEOUT_MS = 20000;

const generateDeviceId = (seed = null) =>
    seed ? crypto.createHash('md5').update(String(seed)).digest('hex') : crypto.randomBytes(16).toString('hex');

async function fetchViuAccount(deviceId) {
    let res;
    try {
        res = await axios.post(VIU_API, { device_id: deviceId }, {
            headers: {
                'User-Agent': UA,
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Origin: 'https://viu.interflazz.my.id',
                Referer: 'https://viu.interflazz.my.id/'
            },
            timeout: TIMEOUT_MS,
            validateStatus: () => true
        });
    } catch (err) {
        if (err.code === 'ECONNABORTED') throw new Error(`Request timeout baad ${TIMEOUT_MS}ms`);
        throw new Error(`Connection nakaam: ${err.message}`);
    }
    if (res.status < 200 || res.status >= 300) throw new Error(`HTTP ${res.status}: ${res.statusText || 'error'}`);
    const data = res.data;
    if (!data || typeof data !== 'object') throw new Error('Response server nahi hai JSON valid.');
    if (!data.success) throw new Error(data.message || 'Failed! Fetch nahi ho saka Account VIU.');
    return {
        message: data.message ?? 'OK',
        is_new: Boolean(data.is_new),
        device_id: data.device_id ?? deviceId,
        account: { email: data.account?.email ?? null, password: data.account?.password ?? null },
        fetched_at: new Date().toISOString()
    };
}

const resultText = (r, deviceId) => {
    const acc = r.account || {};
    const status = r.is_new ? '🆕 *ACCOUNT NAYA*' : '♻️ *ACCOUNT EXISTING*';
    return `✅ *VIU PREMIUM ACCOUNT* 🎬✨

╭┈┈⬡「 🔐 *KREDENSIAL* 」
┃ 📧 *Email:* ${acc.email || '-'}
┃ 🔑 *Password:* ${acc.password || '-'}
┃ 🆔 *Device ID:* ${r.device_id || deviceId}
┃ 🏷️ *Status:* ${status}
┃ 🌐 *Server:* ${r.message || 'OK'}
┃ 🕒 *Taken:* ${new Date(r.fetched_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
╰┈┈┈┈┈┈┈┈⬡

> 🔒 *Save karein device_id aap!* Istemal karein device_id jo sama ke liye login repeat Account mein jo sama.
> 📱 Login mein: https://viu.com — chunein "Login via email"
> ⚠️ Mat badlein password, taake sakta hai dipake bareng-bareng.

Himmmat dekhein, mat bhool gaya rest ya~ 🌸💖`;
};

const helpText = (p) => `🎬 *VIU PREMIUM ACCOUNT* 🔐

> Lein Account VIU premium se server Public.
> Account terikat ke sath *device_id* — istemal karein ID jo sama taake mila Account jo sama.

╭┈┈⬡「 📖 *USAGE* 」
┃ • ${p}viupremium
┃ → Generate Account naya (device_id random)
┃
┃ • ${p}viupremium --device <id>
┃ → Login istemal karein device_id khaas
┃
┃ • ${p}viupremium <id>
┃ → Sama jaise upar (shortcut)
╰┈┈┈┈┈┈┈┈⬡

Misaal:
> ${p}viupremium
> ${p}viupremium 0123456789abcdef0123456789abcdef
> ${p}viupremium --device 0123456789abcdef0123456789abcdef

_Bisa bhi reply paigham jo contains device_id._`;

let handler = async (m, { KUREZA, text, isCreator, isPremium, Reply, checkLimit, addLimit, prefix }) => {
    if (!isCreator && !isPremium) {
        return Reply(
`\`⌜ ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ ⌟\`
> ◦ ᴀᴋsᴇs : *Sirf Premium / Owner*
> ◦ ᴘᴇsᴀɴ : *Feature ye sirf ke liye user Premium & Owner!*`);
    }

    const raw = String(text || m.quoted?.text || m.quoted?.body || '').trim();
    if (/^(help|\?|-h|--help)$/i.test(raw)) return Reply(helpText(prefix));

    if (typeof checkLimit === 'function' && checkLimit(m.sender, isPremium, isCreator)) {
        return Reply(global.mess?.limit || '❌ Limit Daily aap habis!');
    }

    let deviceId = '';
    const flag = raw.match(/(?:--device|-d)\s+([a-f0-9]{32})/i);
    if (flag) deviceId = flag[1].toLowerCase();
    else {
        const id = raw.match(/\b([a-f0-9]{32})\b/i);
        if (id) deviceId = id[1].toLowerCase();
    }
    if (!deviceId && raw) deviceId = generateDeviceId(raw);
    if (!deviceId) deviceId = generateDeviceId();

    const react = (e) => KUREZA.sendMessage(m.chat, { react: { text: e, key: m.key } }).catch(() => {});
    await react('⏳');
    try {
        const result = await fetchViuAccount(deviceId);
        if (typeof addLimit === 'function') addLimit(m.sender, isPremium, isCreator);
        await Reply(resultText(result, deviceId));
        await react('✅');
    } catch (err) {
        console.error('[VIU ERROR]', err.message);
        await react('❌');
        return Reply(
`❌ *Nakaam fetch kar raha hai Account VIU*

╭┈┈⬡「 🧾 *DETAIL ERROR* 」
┃ ${err.message}
┃ 🆔 Device ID: ${deviceId}
╰┈┈┈┈┈┈┈┈⬡

> Koshish karein dobara kuch waqt, ya istemal karein device_id jo different.
> Agar lagatar nakaam, possibility server ho raha down ya~ 🌸`);
    }
};

handler.command = ['viupremium', 'viuprem', 'viu'];
handler.help = ['viupremium [device_id]', 'viupremium --device <id>', 'viupremium help'];
handler.tags = ['premium'];
handler.premium = true;
handler.limit = true;

module.exports = handler;
