// cr: Abdul MD
const cs = require('../../lib/cmdstats')
const { bar } = require('../../lib/fx')
module.exports = {
  name: 'topcmd', command: ['topcmd', 'cmdpopuler', 'riwayat', 'myusage'], category: 'info', emoji: '📊', desc: 'Command sab se aksar istemal hota hai (global) aur History pemakaianmu', usage: '[saya]',
  run: async ({ command, args, sender, reply, prefix }) => {
    const mine = command === 'riwayat' || command === 'myusage' || ['saya', 'me'].includes((args[0] || '').toLowerCase())
    if (mine) {
      const u = cs.userStat(sender)
      const top = Object.entries(u.cmds).sort((a, b) => b[1] - a[1]).slice(0, 8)
      if (!u.n) return reply('Aap abhi nahi ke paas hai History pemakaian.')
      const mx = top[0][1]
      return reply(`📜 *HISTORY PEMAKAIANMU*\n\n▬ *Total command:* ${u.n}\n\n${top.map(([c, n], i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${prefix}${c} — ${n}x\n   ${bar((n / mx) * 100, 10)}`).join('\n')}`)
    }
    const top = cs.topCmds(10)
    if (!top.length) return reply('Abhi nahi maujood hai data pemakaian.')
    const mx = top[0][1]
    await reply(`📊 *Command TERPOPULER*\n\n▬ *Total pemakaian:* ${cs.total()}\n\n${top.map(([c, n], i) => `${['🥇', '🥈', '🥉'][i] || `${i + 1}.`} ${prefix}${c} — ${n}x\n   ${bar((n / mx) * 100, 10)}`).join('\n')}\n\n💡 ${prefix}History ke liye History pribadimu`)
  }
}
