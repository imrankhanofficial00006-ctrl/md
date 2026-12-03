// cr: Abdul MD
// Port se 'plugin naya' (delown.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const fs = require('fs')

const handler = async (m, { sock, text, args, reply, owners, example }) => {
	if (m.isBaileys) return m.reply('ngapain 😂?');

	let targetJid = null;
	if (args[0]) {
		const clean = args[0].replace(/[^0-9]/g, '');
		if (!clean) return reply(example(`reply/tag/nomor`));
		targetJid = clean + '@s.whatsapp.net';
	} else if (m.quoted?.sender) {
		targetJid = m.quoted.sender;
	} else if (m.mentionedJid?.[0]) {
		targetJid = m.mentionedJid[0];
	}
	if (!targetJid) return reply(example(`reply/tag/nomor`));

	const _r = require("../../lib/owners.js").remove(targetJid);
	if (_r === 'fixed') return reply('Owner bunyadi (developer / settings.js) nahi sakta hai delete kiya gaya.');
	if (!_r) return reply('Number nahi mila di list owner.');
	const removed = targetJid;
	reply(`Kamyab delete kar raha ${removed.split('@')[0]} se list owner.`);
};

handler.command = ['delown', 'delowner'];
handler.owner = true;
handler.noJadiBot = true
handler.mainOwner = true

module.exports = S.wrap(handler, {"category": "owner", "extra": ["hapusowner"], "mainOnly": true})
