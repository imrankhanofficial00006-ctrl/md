// cr: Abdul MD
// Port se 'plugin naya' (bratvidvermeil.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, text, prefix, command, reply }) => {
	const pfx = prefix || '.';
	if (!text) return reply(`Type karein teksnya!\n*Misaal:* \`${pfx}${command} vermeil gerak\``);

	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);

	try {
		const buff = await global.fetchApi('kyzz', '/api/maker/bratvid-vermeil', {
			text
		}, { responseType: 'arraybuffer' });

		const webpBuff = await global.videoToWebp(buff);
		const stickerBuff = await global.addExif(webpBuff, global.packname || 'only', global.author || 'Abdul MD.dev');

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
		return await sock.sendMessage(m.chat, { sticker: stickerBuff }, { quoted: m });
	} catch (e) {
		console.error('[BRATVIDVERMEIL ERROR]:', e);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		return reply(`❌ Nakaam bana raha brat video vermeil: ${e.message}`);
	}
};

handler.help = ['bratvidvermeil <teks>'];
handler.tags = ['maker'];
handler.command = ['bratvidvermeil', 'bratvidvermail', 'bratvermeilv', 'bratvermailv', 'bratvermeilvid'];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "sticker"})
