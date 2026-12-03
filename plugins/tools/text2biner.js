// cr: Abdul MD
// Port se 'plugin naya' (text2biner.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, text, prefix, command, reply }) => {
	const pfx = prefix || '.';
	const input = text || (m.quoted && (m.quoted.text || m.quoted.caption));

	if (!input) {
		return reply(
			`🚩 *TEXT TO BINARY*\n\n` +
			`Text likhein jo chahte hain tabdeel kiya gaya ban gaya code biner!\n\n` +
			`*Usage Example:*\n` +
			`\`${pfx + command} Salam World\``
		);
	}

	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);

	try {
		const binary = input.split('').map(char => {
			return char.charCodeAt(0).toString(2).padStart(8, '0');
		}).join(' ');

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);

		return await reply(`✨ *Nateeja TEXT TO BINARY:*\n\n\`\`\`${binary}\`\`\``);

	} catch (e) {
		console.error('[TEXT2BINER ERROR]:', e);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		return reply(`❌ *Error:* ${e.message || e}`);
	}
};

handler.help = ['text2biner <teks>'];
handler.tags = ['tools'];
handler.command = ['text2biner', 'texttobinary'];
handler.limit = true

module.exports = S.wrap(handler, {"category": "tools"})
