// cr: Abdul MD
// Custom Room & Tournament Card Generator (PUBG / Free Fire)
'use strict'

module.exports = {
  name: 'roomcard',
  command: ['roomcard', 'tournamentcard'],
  category: 'game',
  emoji: '🏆',
  plain: true,
  desc: 'PUBG / Free Fire Custom Room ya Tournament announcement card banayein',
  usage: '<RoomID> | <Pass> | <Map> | <Time>',
  run: async ({ command, text, prefix, reply }) => {
    const p = prefix || '.'
    const parts = (text || '').split('|').map((s) => s.trim())
    if (command === 'tournamentcard') {
      if (parts.length < 3) {
        return reply(`⚠️ Format ghalat hai.\n*Example:* \`${p}tournamentcard PUBG Squad Cup | Rs. 200 | Rs. 5,000 | 10:00 PM | 0300-1234567\``)
      }
      const [title, entry, prize, time = 'Tonight 9:00 PM', contact = 'Admin DM'] = parts
      return reply([
        '╔══════════════════════════════╗',
        `║  🏆 *${title.toUpperCase()}*`,
        '╠══════════════════════════════╣',
        `┃ 💵 *Entry Fee :* ${entry}`,
        `┃ 🎁 *Prize Pool:* ${prize}`,
        `┃ ⏰ *Match Time:* ${time}`,
        `┃ 📱 *Register  :* ${contact}`,
        '╠══════════════════════════════╣',
        '┃ ⚡ *No Hack / No Team-Up*',
        '┃ ✅ *Payment screenshot bhej kar slot confirm karein!*',
        '╚══════「 *Abdul MD Gaming* 」══════╝'
      ].join('\n'))
    }
    if (parts.length < 2) {
      return reply(`⚠️ Format ghalat hai.\n*Example:* \`${p}roomcard 8492014 | 1234 | Erangel Squad | 9:30 PM\``)
    }
    const [rid, pass, map = 'Erangel / Bermuda', time = 'Start in 10 mins'] = parts
    return reply([
      '╭───「 🎯 *CUSTOM ROOM DETAILS* 」───╮',
      `│ 🆔 *Room ID  :* \`${rid}\``,
      `│ 🔑 *Password :* \`${pass}\``,
      `│ 🗺️ *Map/Mode :* ${map}`,
      `│ ⏰ *Time     :* ${time}`,
      '├────────────────────────────────────┤',
      '│ ⚠️ *Rules:* Jaldi join karein — no cheating!',
      '╰────────────────────────────────────╯'
    ].join('\n'))
  }
}
