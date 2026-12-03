// cr: Abdul MD
// .setch — set karein Channel Destination default ke liye .swch, .playch, .chname, wagera
const ch = require('../../lib/channels')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'setch',
  command: ['setch', 'setsaluran', 'saluranku'],
  category: 'channel',
  emoji: '📌',
  desc: 'Set karein Channel Destination default (ke liye swch, playch, wagera)',
  usage: '<link saluran> | off',
  owner: true,
  run: async ({ sock, body, prefix, reply }) => {
    const arg = String(body || '').replace(/^\S+\s*/, '').trim()
    const cur = ch.getCurrent()

    if (!arg) {
      return reply(
        panel('CHANNEL DESTINATION', [
          { head: '📌 *CHANNEL DEFAULT*', lines: cur ? [`Naam : ${cur.name}`, `ID : ${cur.id}`, `Role bot : ${cur.role ? cur.role.toLowerCase() : 'nahi known'}`] : ['Belum diatur'] },
          { head: '📖 *USE KARNE KA TAREEQA*', lines: [`${prefix}setch <link saluran>`, `${prefix}setch off  (delete karein)`, `Baad wo: ${prefix}swch, ${prefix}playch, ${prefix}chname, wagera`] }
        ], { tip: '💡 Number bot zaroori toh admin/Owner Channel taake sakta memposting.' })
      )
    }
    if (['off', 'delete karein', 'reset'].includes(arg.toLowerCase())) {
      ch.setCurrent(null)
      return reply('Channel default delete kiya gaya.')
    }

    const ref = ch.parseRef(arg)
    if (!ref) return reply(`Wo nahi hai link/ID Channel.\nMisaal: ${prefix}setch https://whatsapp.com/channel/0029VaXXXXXXXXXX`)
    try {
      const md = await ch.metadata(sock, ref)
      ch.setCurrent({ id: md.id, name: md.name, role: md.role })
      const warn = md.role && !ch.isAdminRole(md.role) ? `\n⚠️ Account bot sirf "${md.role.toLowerCase()}" mein Channel ye. Jadikan admin pehle taake sakta hai memposting.` : ''
      await reply(`✅ Channel default: *${md.name}*\nPengikut: ${md.subs.toLocaleString('id-ID')}${md.role ? `\nRole bot: ${md.role.toLowerCase()}` : ''}${warn}`)
    } catch (err) {
      console.log('[CH] setch:', err.message)
      await reply(`❌ ${ch.explain(err)}`)
    }
  }
}
