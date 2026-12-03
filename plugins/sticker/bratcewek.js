// cr: Abdul MD
// Port se 'plugin naya' (bratcewek.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, text, prefix, command, reply }) => {
	const p = prefix || '.';
	const input = text || (m.quoted && (m.quoted.text || m.quoted.caption));

	if (!input) {
		return reply(
			'🖼️ *BRAT LADKI STICKER*\n\n' +
			'> Meherbani kar ke Text likhein\n\n' +
			`\`Misaal: ${p + command} Hai sab\``
		);
	}

	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);

	try {
		// Lein base URL murni se settings.js
		const baseUrl = global.APIs.deline;
		const stickerUrl = `${baseUrl}/maker/cewekbrat?text=${encodeURIComponent(input.trim())}`;

		await sock.sendImageAsSticker(m.chat, stickerUrl, m, {
			packname: global.packname,
			author: global.author
		});

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);

	} catch (e) {
		console.error('[BRAT LADKI ERROR]:', e);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		return reply('❌ Nakaam bana raha sticker, API ho raha bermasalah.');
	}
};

handler.help = ['bratcewek <teks>', 'cewekbrat <teks>', 'bratgirl <teks>'];
handler.tags = ['maker'];
handler.command = ['bratcewek', 'cewekbrat', 'bratperempuan', 'bratgirl'];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "sticker"})
