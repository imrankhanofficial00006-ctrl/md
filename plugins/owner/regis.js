// cr: Abdul MD
// Port se 'plugin naya' (auto-register.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { reply, args, usedPrefix, command, botSet, setSetting }) => {

	const mode = (args[0] || '').toLowerCase();

	if (!['on', 'off'].includes(mode)) {
		return reply(`*Regis settings*
- Status waqt ye: *${botSet.regis ? 'ON' : 'OFF'}*

*Command*
- ${usedPrefix + command} on *user mandatory list pehle istemal karein bot*
- ${usedPrefix + command} off *user freely istemal karein bot baghair list*`
		);
	}

	const now = setSetting('regis', mode === 'on');
	reply(`Auto register ${now ? '*aktif*' : '*nonaktif*'}
${now ? 'User mandatory list pehle pehle use kar raha hai bot' : 'User zaroorat nahi hai list.'}`);
};

handler.command = ['regis'];
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
