// cr: Abdul MD
const ui = require('../../lib/ui')
const { catIcon } = require('../../lib/menuicons')
module.exports = {
  name: 'fiturcount', command: ['fitur', 'jumlahfitur', 'statfitur'], category: 'info', emoji: '🧮', desc: 'Amount feature bot per category', usage: '',
  run: async ({ plugins, isOwner, reply }) => {
    const { groups, order, visible } = ui.collect(plugins, isOwner)
    const mx = Math.max(...order.map((c) => groups[c].length))
    await reply(`🧮 *Aadad-o-shumar Feature*\n\n▬ *Total command:* ${visible.length}\n▬ *Category:* ${order.length}\n\n${order.map((c) => `${catIcon(c)} *${ui.labelOf(c)}* — ${groups[c].length}\n   ${'▰'.repeat(Math.max(1, Math.round((groups[c].length / mx) * 12)))}`).join('\n')}`)
  }
}
