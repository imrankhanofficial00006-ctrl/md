// cr: Abdul MD
// Port se 'plugin naya' (gc_mute.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, reply, command, getGroup, updateData, getMutedGroups }) => {
	if (!m.isGroup && command !== 'listmute') return reply(require("../../config.js").mess.only.group);

	if (command === 'mute') {
		const chatDb = await getGroup(m.chat);

		if (chatDb.mute === 1) {
			return reply('*Group* ye ho chuka di *mute*');
		}

		await updateData('groups', m.chat, 'mute', 1);
		return reply('Group ye *kamyab di mute*');
	}

	if (command === 'unmute') {
		const chatDb = await getGroup(m.chat);

		if (chatDb.mute === 0) {
			return reply('Group ye nahi di *mute*');
		}

		await updateData('groups', m.chat, 'mute', 0);
		return reply('Group ye *kamyab di unmute*');
	}

	if (command === 'listmute') {
		const list = await getMutedGroups();

		if (!list.length) {
			return reply('Nahi maujood hai Group Chat jo ho raha di-mute.');
		}

		let teks = '*List group di mute*\n\n';

		const rows = await Promise.all(
			list.map(async (row, i) => {
				let nama = 'Unknown';

				try {
					const meta = await sock.groupMetadata(row.id);
					nama = meta.subject;
				} catch {}

				return `- Name : ${nama}\n- ID Group : ${row.id}\n`;
			})
		);

		teks += rows.join('\n');

		return reply(teks);
	}
};

handler.command = ['mute', 'unmute', 'listmute'];
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
