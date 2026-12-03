// cr: Abdul MD
// .pilihgc — chunein group Destination ke liye sab jpm / swgc / bcgc (save hota hai permanen pahunch gaya mein-reset)
const gcsel = require('../../lib/gcselect')

module.exports = {
  name: 'pilihgc',
  command: ['pilihgc', 'targetgc', 'setgctarget', 'listgcnomor'],
  category: 'owner',
  emoji: '🎯',
  desc: 'Chunein group Destination jpm/swgc/bcgc (owner)',
  usage: '[number | naam:Word | all | reset]',
  owner: true,
  run: async ({ sock, sender, text, prefix, command, reply }) => {
    const { fetchGroupsSafe } = require('../../lib/ext/src/lib/jpmHelper.js')
    const groups = await fetchGroupsSafe(sock)
    const list = gcsel.sortedList(groups)
    if (!list.length) return reply('Bot abhi nahi join ho gaya Group mein kahan pun.')
    const arg = String(text || '').trim()
    const saved = gcsel.getSaved(sender)

    if (/^(reset|hapus|clear|all|semua)$/i.test(arg)) {
      gcsel.setSaved(sender, null)
      return reply('✅ Options delete kiya gaya. jpm/swgc/bcgc wapis ke Sab group.')
    }
    if (!arg || /^(\?|list|daftar)$/i.test(arg)) {
      return reply(
        `🎯 *Target group* — ${saved && saved.length ? `${saved.length} Group selected` : 'sab group'}\n\n${gcsel.formatList(list, saved)}\n\n` +
        `Atur: ${prefix}${command} 1,3,5-8\n${prefix}${command} naam:promo\nHapus: ${prefix}${command} reset\n\n_Sekali istemal karein: add karein -gc 1,3 mein end command jpm/swgc._`
      )
    }
    const r = gcsel.resolve(groups, arg)
    if (r.error) return reply(`❌ ${r.error}`)
    if (r.all) { gcsel.setSaved(sender, null); return reply('✅ Target: sab group.') }
    gcsel.setSaved(sender, r.ids)
    const names = r.ids.map((id) => list.find((g) => g.id === id)?.name).filter(Boolean)
    return reply(`✅ Target save hota hai: ${r.ids.length} group\n\n${names.slice(0, 30).map((n, i) => `${i + 1}. ${n}`).join('\n')}${names.length > 30 ? `\n…dan ${names.length - 30} baqi` : ''}\n\nTamam jpm/swgc/bcgc abhi sirf Group mein ye. Delete karein: ${prefix}${command} reset`)
  }
}
