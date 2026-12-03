// cr: Abdul MD
// Port se 'plugin naya' (biner2text.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, text, prefix, command, reply }) => {
	const pfx = prefix || '.';
	const input = text || (m.quoted && (m.quoted.text || m.quoted.caption));

	if (!input) {
		return reply(
			`🚩 *BINARY TO TEXT*\n\n` +
			`Daalein code biner jo chahte hain tabdeel kiya gaya ban gaya text normal!\n\n` +
			`*Usage Example:*\n` +
			`\`${pfx + command} 01001000 01100001 01101100 01101111\``
		);
	}

	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);

	try {
		const binary = input.trim().replace(/\s+/g, '');

		if (!/^[01]+$/.test(binary)) {
			throw new Error('Input sirf ijazat contains number 0 aur 1.');
		}

		if (binary.length % 8 !== 0) {
			throw new Error('Format biner ghalat hai (lamba bit zaroori hai kelipatan 8 bit).');
		}

		const chunks = binary.match(/.{1,8}/g);
		const result = chunks.map(bin => String.fromCharCode(parseInt(bin, 2))).join('');

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);

		return await reply(`✨ *Nateeja BINARY TO TEXT:*\n\n\`\`\`${result}\`\`\``);

	} catch (e) {
		console.error('[BINER2TEXT ERROR]:', e);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		return reply(`❌ *Error:* ${e.message || e}`);
	}
};

handler.help = ['biner2text <kode biner>'];
handler.tags = ['tools'];
handler.command = ['biner2text', 'binarytotext'];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "tools"})
