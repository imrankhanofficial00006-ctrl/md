// cr: Abdul MD
// Port se 'plugin naya' (cekidgc.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, text, args, reply, usedPrefix, command }) => {
	const rawUrl = args[0] || (m.quoted ? (m.quoted.text || '') : text);

	if (!rawUrl) {
		return reply(
			`🔍 *Check karein INFO & ID Group* 🎀\n\n` +
			`Link daalein link group WhatsApp!\n\n` +
			`• 📌 *ᴄᴏɴᴛᴏʜ:* ${usedPrefix + command} https://chat.whatsapp.com/xxxxxx`
		);
	}

	const match = rawUrl.match(/(?:https?:\/\/)?chat\.whatsapp\.com\/([0-9A-Za-z]+)/i);
	if (!match) {
		return reply('❌ Format link ghalat hai! Make sure karein link comes from se chat.whatsapp.com');
	}

	const code = match[1];
	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);

	try {
		const info = await sock.groupGetInviteInfo(code);

		const created = info.creation
			? new Date(info.creation * 1000).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
			: '-';

		let caption = `📋 *DETAIL Maloomat Group*\n\n`;
		caption += `• 🏷️ *Naam:* ${info.subject || '-'}\n`;
		caption += `• 🆔 *ID Group:* \`${info.id || '-'}\`\n`;
		caption += `• 👥 *Total Member:* ${info.size ?? '-'}\n`;
		caption += `• 👑 *Creator:* @${info.owner ? info.owner.split('@')[0] : (info.id ? info.id.split('-')[0] : '-')}\n`;
		caption += `• 📅 *Banaya gaya:* ${created}\n`;
		caption += `• 🔒 *Type:* ${info.isCommunity ? 'Komunitas' : (info.announce ? 'Sirf Admin (Broadcast)' : 'Publik/Terbuka')}\n`;
		if (info.desc) {
			caption += `\n📝 *Tafseel:*\n${info.desc.slice(0, 300)}${info.desc.length > 300 ? '...' : ''}\n`;
		}
		caption += `\n© ${global.namaBot}`;

		const mentions = [];
		if (info.owner) mentions.push(info.owner);

		await sock.sendMessage(m.chat, {
			text: caption.trim(),
			mentions
		}, { quoted: m });

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);

	} catch (e) {
		console.error('[CEKIDGC ERROR]:', e);
		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
		return reply('❌ Nakaam fetch kar raha hai info group. Make sure karein link Invitation abhi bhi on aur nahi mein-reset.');
	}
};

handler.help = ['cekidgc <link gc>', 'idgc <link gc>'];
handler.tags = ['tools'];
handler.command = ['cekidgc', 'idgc', 'infogc'];
handler.limit = true;

module.exports = S.wrap(handler, {"category": "group"})
