// cr: Abdul MD
// Port se 'plugin naya' (cekphising.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const axios = require('axios')

const handler = async (m, { sock, text, usedPrefix, command, reply }) => {
	const p = usedPrefix || '.';
	const inputUrl = text || (m.quoted ? (m.quoted.text || m.quoted.body || m.quoted.caption) : '');

	if (!inputUrl) {
		return reply(
			`Salam 👋\n\n` +
			`Meherbani kar ke daalein link URL jo chahte hain checked keamanannya.\n\n` +
			`Misaal:\n- *${p + command} https://google.com*`
		);
	}

	// Reaction Load ho raha hai
	await sock.sendMessage(m.chat, { react: { text: '🕒', key: m.key } }).catch(() => null);

	try {
		const apiUrl = `https://api.nexray.eu.cc/tools/webphishing?url=${encodeURIComponent(inputUrl.trim())}`;
		const res = await axios.get(apiUrl, {
			headers: {
				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
			},
			timeout: 20000
		});
		const data = res.data;

		if (!data.status || !data.result) {
			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
			return reply('⚠️ Nakaam checking URL. Make sure karein link jo entered valid ya koshish karein dobara baad mein.');
		}

		const { result } = data;

		let info = `🛡️ *Nateeja SCAN URL* 🛡️\n\n`;
		info += `🔗 *URL:* ${result.scanned_url}\n`;
		info += `📊 *Status:* ${result.status_description}\n\n`;
		info += `*DETAIL SCAN:*\n`;
		info += `- Phishing: ${result.is_phishing ? '🚨 Ya' : '✅ Nahi'}\n`;
		info += `- Mengandung Malware: ${result.contains_malware ? '🚨 Ya' : '✅ Nahi'}\n`;
		info += `- Le kar ja raha hai ke Situs Dangerous: ${result.sends_to_harmful_sites ? '🚨 Ya' : '✅ Nahi'}\n`;
		info += `- Menginstal Software Evil: ${result.installs_malicious_software ? '🚨 Ya' : '✅ Nahi'}\n`;
		info += `- Unduhan Nahi Wajar: ${result.uncommon_downloads ? '🚨 Ya' : '✅ Nahi'}\n\n`;
		info += `_Terakhir dipindai: ${new Date(result.last_modified).toLocaleString('id-ID')}_`;

		// Reaction Kamyab & Bhejein Nateeja
		await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null);
		
		await sock.sendMessage(m.chat, {
			text: info,
			contextInfo: {
				isForwarded: true,
				forwardingScore: 9999,
				forwardedNewsletterMessageInfo: {
					newsletterName: global.namech || "Abdul MD Channel",
					newsletterJid: global.idch || "120363424132521336@newsletter"
				}
			}
		}, { quoted: m });

	} catch (error) {
		console.error('[Phishing Check Error]', error);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		reply(`😔 Koi error aa gaya hai System waqt checking URL wo: ${error.message || error}`);
	}
};

handler.help = ['cekphising <url>', 'checkphishing <url>', 'webphishing <url>', 'phisingataubukan <url>'];
handler.tags = ['tools', 'internet'];
handler.command = ['cekphising', 'phisingataubukan', 'checkphishing', 'webphishing'];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "tools"})
