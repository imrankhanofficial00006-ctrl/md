// cr: Abdul MD
const antispam = require('../../lib/antispam')

module.exports = {
  name: 'antispam',
  command: ['antispam', 'antiflood'],
  category: 'group',
  desc: 'Anti-spam: tindak member jo bhejein paigham beruntun (on/off)',
  usage: 'on | off',
  group: true,
  admin: true,
  run: async ({ from, args, prefix, reply }) => {
    const v = (args[0] || '').toLowerCase()
    if (v === 'on' || v === 'off') {
      antispam.setEnabled(from, v === 'on')
      return reply(
        v === 'on'
          ? `✅ Anti-spam on. Member (non-admin) jo bhej raha ${antispam.LIMIT}+ paigham mein ${antispam.WINDOW / 1000} second hoga diperingatkan.\nAgar bot admin, paigham spam shamil hon delete kiya gaya.`
          : '❎ Anti-spam turned OFF.'
      )
    }
    await reply(`Anti-spam: *${antispam.enabled(from) ? 'ACTIVE' : 'DEAD'}*\nGunakan: ${prefix}antispam on / off`)
  }
}
