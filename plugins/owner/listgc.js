// cr: Abdul MD
// Port se 'plugin naya' (listgc-bypass.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { sock, reply, getAllBypassGroups }) => {
	let groups = [];

	try {
		groups = await getAllBypassGroups();
	} catch (e) {
		console.error('[listgc] nakaam lein data group:', e.message);
		return reply('Koi error aa gaya hai waqt read karta hai data group.');
	}

	if (!groups.length) {
		return reply('Abhi nahi maujood hai group jo di-*bypass* (sab group abhi bhi status normal / OFF).');
	}

	let teks = `*List Group Bypass Mode-Self*\nTotal: ${groups.length} group\n\n`;

	for (let i = 0; i < groups.length; i++) {
		const jid = groups[i].id;
		let name = jid;
		try {
			const meta = sock.getCachedGroupMetadata
				? await sock.getCachedGroupMetadata(jid)
				: await sock.groupMetadata(jid);
			name = meta?.subject || jid;
		} catch (_) {
			name = jid;
		}
		teks += `${i + 1}. *${name}*\n    └ ${jid}\n`;
	}

	return reply(teks.trim());
};

handler.command = ['listgc', 'lgc'];
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
