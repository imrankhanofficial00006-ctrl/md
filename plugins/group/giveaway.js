// cr: Abdul MD
const { shuffle, userOf } = require('../../lib/fx')
module.exports = {
  name: 'giveaway', command: ['giveaway', 'kocok', 'pemenang'], category: 'group', emoji: '🎁', desc: 'Admin: Winner draw karein Random se member group (baghair admin & bot)', usage: '<jumlah pemenang> [Reward] [sab]',
  group: true, admin: true,
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const n = Math.max(1, Math.min(10, parseInt(args[0], 10) || 1))
    const withAdmin = args.includes('semua')
    const prize = args.slice(1).filter((a) => a !== 'semua').join(' ') || 'Surprise spesial 🎁'
    const meta = await sock.groupMetadata(from)
    const pool = meta.participants.filter((p) => (withAdmin || !p.admin) && userOf(p.id) !== userOf(sock.user?.id)).map((p) => p.id)
    if (pool.length < n) return reply('Member jo memenuhi Requirement kam se Amount Winner.')
    const win = shuffle(pool).slice(0, n)
    await sock.sendMessage(from, { text: `🎁 *GIVEAWAY*\n\n▬ *Reward:* ${prize}\n▬ *Participant:* ${pool.length}\n\n🏆 *WINNER*\n${win.map((j, i) => `${['🥇', '🥈', '🥉'][i] || '🎉'} @${userOf(j)}`).join('\n')}\n\nMubarak! 🎊`, mentions: win }, { quoted: msg })
  }
}
