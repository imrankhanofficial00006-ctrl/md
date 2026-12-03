// cr: Abdul MD
// Port se 'plugin naya' (noprefix-owner.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const handler = async (m, { reply, args, usedPrefix, command, botSet, setNoPrefix }) => {
  const mode = (args[0] || '').toLowerCase()

  if (!['on', 'off'].includes(mode)) {
    return reply(`Misaal ${usedPrefix + command} on/off

Agar mode on bot sakta hai istemal hota hai baghair prefix (khaas taur par ke liye owner)`)
  }

  const now = setNoPrefix(mode === 'on')
  reply(`No prefix ${now ? '*aktif*' : '*nonaktif*'}\n${now ? 'Owner sakta send karein command baghair prefix' : 'User mandatory use karein prefix!.'}`)
}

handler.command = ['noprfx']
handler.owner = true

module.exports = S.wrap(handler, {"category": "owner"})
