// cr: Abdul MD
// Port se 'plugin naya' (gitclone.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
/**
 * Abdul MD — WhatsApp Bot
 * 
 * Library      : @whiskeysockets/baileys
 * Type         : Plugins | ESM Modules
 * Creator      : Abdul MD
 * Recode       : Abdul MD
 * 
 * Official Channels:
 * • https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
 * 
 * Documentation:
 * [ID] Read karein README.md dekhne ke liye Guide.
 * [EN] Read README.md dekhne ke liye Guide.
 * 
 * Distribution Notice:
 * Forbidden menyebarkan source code ye taur par Free
 * 
 * Violation Towards ketentuan ye sakta menyebabkan
 * penghentian update aur Support Towards source code.
 * 
 * Copyright © Abdul MD 2026
 * All Rights Reserved.
 */

const regex = /(?:https?|git)(?::\/\/|@)github\.com[\/:]([^\/:]+)\/([^\/\s#?]+)/i;

const handler = async (m, { sock, text, prefix, command, reply }) => {
	const pfx = prefix || '.';
	const input = text || (m.quoted && (m.quoted.text || m.quoted.caption));

	if (!input) {
		return reply(
			`📦 *GITHUB REPOSITORY CLONE*\n\n` +
			`Download karein repository GitHub Public mein format file ZIP.\n\n` +
			`*Usage Example:*\n` +
			`• \`${pfx + command} https://github.com/user/repo\`\n` +
			`• Paigham ko reply karein link GitHub ke sath \`${pfx + command}\``
		);
	}

	const match = input.trim().match(regex);
	if (!match) {
		return reply('❌ URL repository GitHub ghalat hai. Make sure karein format link sahi.');
	}

	const [, user, rawRepo] = match;
	const repo = rawRepo.replace(/\.git$/, '');

	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);

	const zipUrl = `https://api.github.com/repos/${user}/${repo}/zipball`;

	try {
		const response = await fetch(zipUrl, {
			headers: {
				'User-Agent': 'Abdul MD/WhatsApp-Bot',
				'Accept': 'application/vnd.github.v3+json'
			},
			signal: AbortSignal.timeout(60000)
		});

		if (!response.ok) {
			if (response.status === 404) {
				throw new Error('Repository nahi mila ya bersifat privat.');
			}
			throw new Error(`GitHub API error (${response.status})`);
		}

		const buffer = Buffer.from(await response.arrayBuffer());
		const fileName = `${repo}.zip`;

		const caption = [
			'📦 *GITHUB REPOSITORY DOWNLOADED*',
			'',
			`• 👤 *Author:* ${user}`,
			`• 📁 *Repo:* ${repo}`,
			`• 💾 *Size File:* ${(buffer.length / (1024 * 1024)).toFixed(2)} MB`,
			'',
			`© ${global.namaBot}`
		].join('\n');

		await sock.sendMessage(
			m.chat,
			{
				document: buffer,
				mimetype: 'application/zip',
				fileName,
				caption
			},
			{ quoted: m }
		);

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);

	} catch (e) {
		console.error('[GITCLONE ERROR]:', e);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		return reply(`❌ Nakaam fetch kar raha hai repository GitHub: ${e.message || e}`);
	}
};

handler.help = ['gitclone <link github>'];
handler.tags = ['downloader'];
handler.command = ['gitdl', 'ghclone'];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "downloader"})
