// cr: Abdul MD
// Port se 'plugin naya' (offgc.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { getGroup, updateData, reply, usedPrefix }) => {
	if (!m.isGroup) return reply(`Command *${usedPrefix}offgc* sirf sakta hai istemal hota hai *di mein group*!`);

	const group = await getGroup(m.chat);

	if (!group.gcbypass || group.gcbypass === 0) {
		return reply(
			`Group ye *ho chuka* mein status normal (*OFF*).\n` +
			`Waqt bot mode *self*, sirf owner jo sakta hai istemal karein feature bot Group mein ye.`
		);
	}

	await updateData('groups', m.chat, 'gcbypass', 0);

	return reply(
		`❌ *Bypass mode-self turned OFF* ke liye group ye.\n\n` +
		`Agar bot ho raha mode *self*, member is ke ilawa owner nahi sakta hai dobara use karta hai feature bot Group mein ye.`
	);
};

handler.command = ['offgc'];
handler.group = true;
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
