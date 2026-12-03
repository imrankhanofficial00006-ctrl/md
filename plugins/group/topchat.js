// cr: Abdul MD
const activity = require('../../lib/activity')

module.exports = {
  name: 'topchat',
  command: ['topchat', 'aktif', 'topaktif'],
  category: 'group',
  desc: 'Member sab se on Group mein (jab se bot shuru karein mencatat)',
  usage: '[reset]',
  group: true,
  run: async ({ sock, msg, from, args, isAdmin, isOwner, reply }) => {
    if ((args[0] || '').toLowerCase() === 'reset') {
      if (!isAdmin && !isOwner) return reply('Sirf admin jo sakta hai mereset aadad-o-shumar.')
      activity.reset(from)
      return reply('Aadad-o-shumar Activity group direset.')
    }
    const rows = activity.top(from, 10)
    if (!rows.length) return reply('Abhi nahi maujood hai data Activity Group mein ye.')
    const medal = ['🥇', '🥈', '🥉']
    const text = [
      '*📊 MEMBER PALING AKTIF*',
      '',
      ...rows.map(([num, n], i) => `${medal[i] || `${i + 1}.`} @${num} — ${n} Message`),
      '',
      `Total paigham Recorded: ${activity.total(from)}`
    ].join('\n')
    await sock.sendMessage(from, { text, mentions: rows.map(([n]) => `${n}@s.whatsapp.net`) }, { quoted: msg })
  }
}
