// cr: Abdul MD
// Random Squad / Team Generator
'use strict'

module.exports = {
  name: 'teamgen',
  command: ['teamgen'],
  category: 'game',
  emoji: '👥',
  plain: true,
  desc: 'Players ki list ko random balanced Teams / Squads mein divide karein',
  usage: '<teams_count> <player1, player2, ...>',
  run: async ({ args, prefix, reply }) => {
    const p = prefix || '.'
    const numTeams = Math.max(2, Math.min(10, parseInt(args[0], 10) || 0))
    const rawList = args.slice(1).join(' ')
    const players = rawList.split(/[,|\n]+/).map((s) => s.trim()).filter(Boolean)
    if (!numTeams || players.length < 2) {
      return reply(`⚠️ Format ghalat hai.\n*Example:* \`${p}teamgen 2 Ali, Hamza, Bilal, Usman, Zain, Saad\``)
    }
    for (let i = players.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[players[i], players[j]] = [players[j], players[i]]
    }
    const teams = Array.from({ length: numTeams }, () => [])
    players.forEach((pl, idx) => teams[idx % numTeams].push(pl))
    const lines = teams.map((t, i) => `│ 🚩 *Team ${i + 1}:* ${t.join(', ') || '-'}`)
    return reply(['╭───「 👥 *RANDOM SQUAD GENERATOR* 」───╮', ...lines, '╰──────────────────────────────────────╯'].join('\n'))
  }
}
