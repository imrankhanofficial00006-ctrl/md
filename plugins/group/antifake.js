// cr: Abdul MD
// .antifake — remove karein automatic member naya ke sath number bahar code Country jo allowed
const gg = require('../../lib/groupguard')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'antifake',
  command: ['antifake', 'antiasing', 'antinomor'],
  category: 'group',
  emoji: '🚫',
  desc: 'Remove karein automatic member naya ke sath code Country nahi allowed',
  usage: 'on|off|allow <kode...>|status',
  group: true,
  admin: true,
  run: async ({ sock, from, args, prefix, reply }) => {
    const g = gg.cfg(from)
    const sub = (args[0] || 'status').toLowerCase()

    if (sub === 'on' || sub === 'off') {
      g.fake.on = sub === 'on'
      gg.save()
      return reply(g.fake.on ? `🚫 Antifake *on*. Member naya ke sath number bahar ${g.fake.allow.map((x) => '+' + x).join(', ')} hoga nikala gaya.\nBot zaroori hai toh admin. Member purana nahi terpengaruh.` : 'Antifake turned OFF.')
    }
    if (sub === 'allow') {
      const codes = args.slice(1).map((x) => x.replace(/\D/g, '')).filter(Boolean)
      if (args[1] && args[1].toLowerCase() === 'reset') {
        g.fake.allow = ['62']
        gg.save()
        return reply('Code Country returned ke +62 sirf.')
      }
      if (!codes.length || codes.length > 10 || codes.some((c) => c.length > 4)) return reply(`Fill karein code Country (number, Max 4 digit).\nMisaal: ${prefix}antifake allow 62 60 65\nReturn karein: ${prefix}antifake allow reset`)
      g.fake.allow = [...new Set(codes)]
      gg.save()
      return reply(`Code Country jo allowed: ${g.fake.allow.map((x) => '+' + x).join(', ')}`)
    }
    const meta = await sock.groupMetadata(from)
    const botAdmin = gg.botIsAdmin(sock, meta)
    await reply(
      panel('ANTIFAKE', [
        { head: '⚙️ *SETTINGS*', lines: [`Status : ${g.fake.on ? '✅ Active' : '❌ Dead'}`, `Code Country allowed : ${g.fake.allow.map((x) => '+' + x).join(', ')}`, `Bot admin : ${botAdmin ? 'Ya' : '⚠️ Nahi (nahi kar sakte menindak)'}`] },
        { head: '📖 *COMMAND*', lines: [`${prefix}antifake on | off`, `${prefix}antifake allow 62 60 (tabdeel karein code Country)`, `${prefix}antifake allow reset`] }
      ], { tip: '💡 Member jo added seedha ki taraf se admin nahi removed.' })
    )
  }
}
