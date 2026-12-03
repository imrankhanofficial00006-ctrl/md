// cr: Abdul MD
const sv = require('../../lib/survival')
module.exports = {
  name: 'setsurvival',
  command: ['setsurvival', 'survival-mode'],
  category: 'owner',
  desc: 'On karein/band karein mode bertahan Alive (Fee taqat, balance, limit per feature)',
  usage: '.setsurvival on|off',
  owner: true,
  run: async ({ args, prefix, reply }) => {
    const a = (args[0] || '').toLowerCase()
    if (!['on', 'off'].includes(a)) return reply(`Mode bertahan Alive abhi: ${sv.enabled() ? 'ACTIVE' : 'DEAD'}\nUbah: ${prefix}setsurvival on|off`)
    sv.setEnabled(a === 'on')
    return reply(`Mode bertahan Alive ${a === 'on' ? 'enabled' : 'turned OFF'}.`)
  }
}
