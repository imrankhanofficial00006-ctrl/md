// cr: Abdul MD
// Port se 'plugin naya' (ongc.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { getGroup, updateData, reply, usedPrefix }) => {
	if (!m.isGroup) return reply(`Command *${usedPrefix}ongc* sirf sakta hai istemal hota hai *di mein group*!`);

	const group = await getGroup(m.chat);

	if (group.gcbypass === 1) {
		return reply(
			`Group ye *ho chuka* mein status bypass (*ON*).\n` +
			`Member Fixed sakta hai istemal karein feature bot agarche bot ho raha mode *self*.`
		);
	}

	await updateData('groups', m.chat, 'gcbypass', 1);

	return reply(
		`*Bypass mode-self enabled* ke liye group ye!\n\n` +
		`Shuru karein abhi, agarche bot ho raha mode *self*, sab member Group mein ye Fixed sakta hai use karta hai feature-feature bot.\n\n` +
		`Type karein *${usedPrefix}offgc* ke liye OFF kar raha hai wapis.`
	);
};

handler.command = ['ongc'];
handler.group = true;
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
