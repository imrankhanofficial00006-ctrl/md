// cr: Abdul MD
// .sider — member jo abhi nahi kabhi chat (se aadad-o-shumar Activity bot)
const activity = require('../../lib/activity')
const { userOf, isBot } = require('../../lib/utils')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'sider',
  command: ['sider', 'diam', 'silentreader'],
  category: 'group',
  emoji: '👻',
  desc: 'List member jo abhi nahi kabhi chat (silent reader)',
  usage: '[tag]',
  group: true,
  admin: true,
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const meta = await sock.groupMetadata(from)
    const keys = new Set(activity.top(from, 1e9).map(([k]) => k))
    if (!keys.size) return reply('Abhi nahi maujood hai data Activity Group mein ye, toh abhi nahi sakta hai menentukan kaun jo chup. Koshish karein dobara baad group chat karein kuch waqt.')

    const idsOf = (p) => [p.id, p.jid, p.lid, p.phoneNumber].filter(Boolean).map(userOf)
    const silent = meta.participants.filter((p) => !isBot(sock, p.id) && !idsOf(p).some((k) => keys.has(k)))
    const total = meta.participants.length
    if (!silent.length) return reply('Sab member ho chuka kabhi chat. Group jo Alive! 🎉')

    const tag = (args[0] || '').toLowerCase() === 'tag'
    const shown = silent.slice(0, 50)
    const display = (p) => userOf(p.phoneNumber || p.jid || p.id)
    const text = panel(
      'SILENT READER',
      [
        { head: '📊 *SUMMARY*', lines: [`Total member : ${total}`, `Kabhi chat : ${total - silent.length}`, `Abhi nahi kabhi chat : ${silent.length}`] },
        { head: '👻 *LIST*', lines: shown.map((p, i) => `${i + 1}. @${display(p)}${p.admin ? ' (admin)' : ''}`) }
      ],
      { tip: `💡 Calculated jab se bot shuru karein mencatat. ${tag ? '' : `Type karein ${prefix}sider tag ke liye menandai wo log.`}${silent.length > shown.length ? ` (+${silent.length - shown.length} lainnya)` : ''}`.trim() }
    )
    await sock.sendMessage(from, { text, mentions: tag ? shown.map((p) => p.phoneNumber || p.jid || p.id) : [] }, { quoted: msg })
  }
}
