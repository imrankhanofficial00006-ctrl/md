// cr: Abdul MD
// Port se 'plugin naya' (addown.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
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

	const isLid = targetJid.endsWith('@lid');

	if (!isLid) {
		let ceknya = await sock.onWhatsApp(targetJid);
		if (ceknya.length == 0) return reply(`Number likhein jo valid aur Registered mein WhatsApp!`);
	}

	if (!require("../../lib/owners.js").add(targetJid)) return reply('Number ho chuka maujood hai di list owner.');
	reply(`Kamyab add kar raha hai ${targetJid.split('@')[0]}${isLid ? ' (lid)' : ''} ke list owner.`);
};

handler.command = ['addown', 'addowner'];
handler.owner = true;
handler.noJadiBot = true
handler.mainOwner = true

module.exports = S.wrap(handler, {"category": "owner", "extra": ["tambahowner"], "mainOnly": true})
