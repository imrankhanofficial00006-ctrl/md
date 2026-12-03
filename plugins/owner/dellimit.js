// cr: Abdul MD
// Port se 'plugin naya' (dellimit.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const { getUser: _gu, save: _save } = require("../../lib/db.js")
const getUser = async (jid) => ({ ...(_gu(jid)), limit_val: _gu(jid).limit })
const incrementData = async (_t, jid, _f, n) => { const u = _gu(jid); u.limit = Math.max(0, u.limit + n); _save() }

const handler = async (m, { text, usedPrefix, command, reply }) => {
	let target = m.quoted ? m.quoted.sender : m.mentionedJid?.[0]
	let amount = 0

	const args = text.trim().split(/\s+/)

	if (target) {
		amount = parseInt(args[0]) || parseInt(args[1])
	} else if (args[0] && args[1]) {
		target = args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net'
		amount = parseInt(args[1])
	}

	if (!target || isNaN(amount) || amount <= 0) {
		return reply(
			`*Format ghalat hai!*\n\n` +
			`Example pemakaian:\n` +
			`• Paigham ko reply karein: \`${usedPrefix + command} 10\`\n` +
			`• Tag shakhs: \`${usedPrefix + command} 10 @user\`\n` +
			`• Type karein number: \`${usedPrefix + command} 6285181833750 10\``
		)
	}

	await getUser(target)
	await incrementData('users', target, 'limit_val', -amount)
	const user = await getUser(target)

	if (user.limit_val < 0) {
		user.limit_val = 0
	}

	return reply(`✅ Kamyab kam kar raha hai *-${amount}* limit se @${target.split('@')[0]}.\nRemaining limit abhi: *${user.limit_val}*`, null, {
		mentions: [target]
	})
}

handler.command = ['dellimit']
handler.owner = true

module.exports = S.wrap(handler, {"category": "owner", "extra": ["kurangilimit"]})
