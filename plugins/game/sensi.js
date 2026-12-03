// cr: Abdul MD
// Pro Sensitivity Presets for PUBG Mobile & Free Fire
'use strict'

module.exports = {
  name: 'sensi',
  command: ['sensi'],
  category: 'game',
  emoji: '🎯',
  plain: true,
  desc: 'PUBG Mobile aur Free Fire ke liye Zero-Recoil Pro Sensitivity presets dekhein',
  usage: '<pubg|ff>',
  run: async ({ args, prefix, reply }) => {
    const g = (args[0] || 'pubg').toLowerCase()
    if (g === 'ff' || g === 'freefire') {
      return reply([
        '╭───「 🎯 *FREE FIRE HEADSHOT SENSI* 」───╮',
        '│ • *General   :* 195',
        '│ • *Red Dot   :* 188',
        '│ • *2x Scope  :* 175',
        '│ • *4x Scope  :* 165',
        '│ • *Sniper    :* 110',
        '│ • *Free Look :* 145',
        '│ • *Fire Btn  :* 48% - 52%',
        '╰────────────────────────────────────────╯'
      ].join('\n'))
    }
    return reply([
      '╭───「 🎯 *PUBG ZERO-RECOIL SENSI* 」───╮',
      '│ *CAMERA / ADS:*',
      '│ • *TPP No Scope:* 125%  |  *Red Dot:* 65%',
      '│ • *2x Scope    :* 42%   |  *3x Scope:* 30%',
      '│ • *4x Scope    :* 24%   |  *6x Scope:* 16%',
      '│',
      '│ *GYROSCOPE (FULL GYRO):*',
      '│ • *TPP No Scope:* 360%  |  *Red Dot:* 340%',
      '│ • *3x Scope    :* 240%  |  *4x Scope:* 210%',
      '╰───────────────────────────────────────╯',
      `_Free Fire ke liye \`${prefix || '.'}sensi ff\` bhejein._`
    ].join('\n'))
  }
}
