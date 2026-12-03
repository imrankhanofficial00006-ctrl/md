// cr: Abdul MD
// owner/dmsg — delete karein paigham shakhs doosra Group mein baghair zaroorat hai admin (ghost delete). Paigham ko reply karein target phir bhejein command.
// Version naya: ID target taken seedha se reply, maujood hai pembatas burst per group, aur paigham command shamil hon delete kiya gaya.
const gd = require('../../lib/ghostdel')
const { getContextInfo } = require('../../lib/utils')

module.exports = {
  name: 'dmsg',
  command: ['dmsg', 'deletefake', 'delmsg'],
  category: 'owner',
  desc: 'Delete karein paigham shakhs doosra Group mein baghair admin (ghost delete)',
  usage: '(reply paigham target)',
  owner: true,
  group: true,
  selfReact: true,
  run: async ({ sock, msg, from, config, reply }) => {
    const ci = getContextInfo(msg)
    const targetId = ci?.stanzaId
    const cmdId = msg.key?.id
    if (!ci?.quotedMessage || !targetId) return reply('❌ Paigham ko reply karein jo chahte hain processed.')
    if (!cmdId) return reply('❌ ID paigham command nahi mila; Process DMSG cancelled.')
    if (targetId === cmdId) return reply('❌ Paigham target nahi ijazat sama ke sath paigham command.')

    const o = gd.opts(config)
    if (gd.limited(from, o)) return reply(`❌ Ghost delete ho raha dibatasi (${o.ghostBurst}x per ${o.ghostBurstWindow / 1000} second). Paigham target nahi delete kiya gaya.`)

    try {
      await gd.ghostDelete(sock, from, targetId, config)
      gd.mark(from, o)
    } catch (err) {
      console.log('[dmsg:target]', err)
      return reply(`❌ Nakaam delete kar raha paigham target: ${err?.message || err}`)
    }
    // paigham command ka Sender shamil hon delete kiya gaya (Failure yahan nahi dianggap error)
    try { await gd.ghostDelete(sock, from, cmdId, config) } catch (err) { console.log('[dmsg:command]', err?.message || err) }
  }
}
