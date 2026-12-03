// cr: Abdul MD
// Port se 'plugin naya' (bratvidgojo.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, text, prefix, command, reply }) => {
	const pfx = prefix || '.';
	if (!text) return reply(`Type karein teksnya!\n*Misaal:* \`${pfx}${command} hollow purple\``);

	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);

	try {
		const buff = await global.fetchApi('kyzz', '/api/maker/brat-gojov', {
			text
		}, { responseType: 'arraybuffer' });

		const webpBuff = await global.videoToWebp(buff);
		const stickerBuff = await global.addExif(webpBuff, global.packname || 'only', global.author || 'Abdul MD.dev');

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
		return await sock.sendMessage(m.chat, { sticker: stickerBuff }, { quoted: m });
	} catch (e) {
		console.error('[BRATGOJOV ERROR]:', e);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		return reply(`❌ Nakaam bana raha brat video gojo: ${e.message}`);
	}
};

handler.help = ['bratgojov <teks>'];
handler.tags = ['maker'];
handler.command = ['bratvidgojo', 'bratgojov', 'bratvgojo', 'gojovbrat', 'vidbratgojo', 'bratvideogojo', 'bratgojovid'];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "sticker"})
