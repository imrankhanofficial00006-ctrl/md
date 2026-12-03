// cr: Abdul MD
'use strict'
const crypto = require('crypto')
module.exports = {
  name: 'passgen',
  command: ['password', 'passgen', 'pw'],
  category: 'tools',
  emoji: '🔐',
  desc: 'Mazboot aur mehfooz random password banayein',
  usage: '[lambai 8-64]',
  run: async ({ args, reply }) => {
    const len = Math.min(64, Math.max(8, parseInt(args[0], 10) || 16))
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?'
    let pw = ''
    for (let i = 0; i < len; i++) pw += chars[crypto.randomInt(0, chars.length)]
    return reply([
      '╭───「 🔐 *PASSWORD GENERATOR* 」',
      `│ ▸ *Lambai*   : ${len} huroof`,
      `│ ▸ *Password* : \`${pw}\``,
      '╰──────────────────────────',
      '_Copy kar ke mehfooz jagah save kar lein — Abdul MD_'
    ].join('\n'))
  }
}
