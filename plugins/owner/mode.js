// cr: Abdul MD
// Port se 'plugin naya' (modebot.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { args, command, usedPrefix, botSet, setSetting }) => {
	const text = args[0] ? args[0].toLowerCase() : '';

	if (command === 'public' || (command === 'mode' && text === 'public')) {
		setSetting('public', true);
		return m.reply('Kamyab change ke *mode public*');
	}

	if (command === 'self' || (command === 'mode' && text === 'self')) {
		setSetting('public', false);
		return m.reply('Kamyab change ke *mode self*');
	}

	if (command === 'mode') {
		const statusStr = botSet.public ? 'Public mode' : 'Self mode';

		return m.reply(
			`*Mode bot settings*\n` +
			`- Mode waqt ye: *${statusStr}*\n\n` +
			`*Command vailid*\n` +
			`- ${usedPrefix}mode public *sab shakhs sakta hai istemal karein bot*\n` +
			`- ${usedPrefix}mode self *sirf owner jo sakta hai istemal karein bot*`
		);
	}
};

handler.command = ['mode', 'public', 'self'];
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
