// cr: Abdul MD
// Pro Stylish Nickname Generator for PUBG & Free Fire
'use strict'

const MAPS = [
  (s) => `亗『${s}』亗`,
  (s) => `乡${s}乡`,
  (s) => `꧁༒☬${s}☬༒꧂`,
  (s) => `★彡[${s}]彡★`,
  (s) => `メ${s}メ`,
  (s) => `×͜× ${s} 亗`,
  (s) => `么${s}么`,
  (s) => `⚡${s.toUpperCase()}⚡`,
  (s) => `『PRO』•${s}`,
  (s) => `❖${s}❖`
]

module.exports = {
  name: 'gamingname',
  command: ['pubgname', 'ffname'],
  category: 'game',
  emoji: '🎮',
  plain: true,
  desc: 'PUBG aur Free Fire ke liye 10 Pro Stylish Nicknames generate karein',
  usage: '<naam>',
  run: async ({ args, text, prefix, command, reply }) => {
    const p = prefix || '.'
    const nm = (text || '').trim()
    if (!nm) return reply(`⚠️ Apna gaming naam likhein.\n*Example:* \`${p}${command} Abdul\``)
    const styles = MAPS.map((fn, i) => `│ ${i + 1}. ${fn(nm)}`)
    return reply([
      `╭───「 🎮 *PRO ${command === 'ffname' ? 'FREE FIRE' : 'PUBG'} NAMES* 」───╮`,
      ...styles,
      '╰────────────────────────────────────╯',
      '_Copy kar ke apni game profile mein paste karein!_'
    ].join('\n'))
  }
}
