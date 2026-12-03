// cr: Abdul MD
// Port se 'plugin naya' (prefix.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { args, usedPrefix, command, botSet, setSetting }) => {
	if (command === 'setprefix') {
		if (!args[0])
			return m.reply(`*Method penggunan:*
- ${usedPrefix}setprefix [new prefix]

*Istemal ki misaal*
- ${usedPrefix}setprefix /`);

		const newPrefix = args[0];
		setSetting('prefix', newPrefix);

		return m.reply(`Prefix *[ ${usedPrefix} ]* kamyab mein tabdeel karein ban gaya *[ ${newPrefix} ]*`);
	}

	if (command === 'delprefix') {
		setSetting('prefix', '.');

		return m.reply(`Prefix kamyab di delete karein!`);
	}

	if (command === 'prefix') {
		const mode = args[0] ? args[0].toLowerCase() : '';

		if (mode === 'on') {
			if (botSet.multiprefix) return m.reply('Ho chuka mein mode on!');
			const p = botSet.prefix || '.';
			setSetting('multiprefix', true);
			return m.reply(`*Prefix ON ✅*
            
Istemal karein awalan prefix *${p}* ke liye start kar raha hai bot!

${usedPrefix}setprefix *ke liye change kar raha hai prefix*
${usedPrefix}prefix off *agar baghair prefix*`);
		}

		if (mode === 'off') {
			if (!botSet.multiprefix) return m.reply('Ho chuka mein mode offline!');

			setSetting('multiprefix', false);
			return m.reply(`*Prefix OFF ✅*
            
*Istemal karein bot baghair awalan prefix*
${usedPrefix}prefix on *agar use kar raha hai prefix*`);
		}

		const status = botSet.multiprefix ? 'ON' : 'OFF';
		const p = botSet.prefix || '.';

		return m.reply(`*Prefix settings*
- Mode prefix : *${status}*
- Prefix waqt ye : *${p}*

*Command :*
- ${usedPrefix}prefix on *use kar raha hai prefix*
- ${usedPrefix}prefix off *baghair prefix*
- ${usedPrefix}setprefix *settings prefix*`);
	}
};

handler.command = ['prefix', 'setprefix', 'delprefix'];
handler.owner = true;

module.exports = S.wrap(handler, {"category": "owner"})
