// cr: Abdul MD
const { getGroup, setGroup } = require('../../lib/groups')

const modes = { on: 'wa', wa: 'wa', all: 'all', off: 'off' }
const names = { wa: 'Group Link WhatsApp', all: 'tamam link', off: 'Dead' }

module.exports = {
  name: 'antilink',
  command: ['antilink'],
  category: 'group',
  desc: 'Delete karein link jo bheja gaya member',
  usage: 'wa|all|off',
  admin: true,
  run: async ({ from, args, prefix, isBotAdmin, reply }) => {
    const mode = modes[(args[0] || '').toLowerCase()]

    if (!mode) {
      return reply(
        [
          '*ANTILINK*',
          `Status: ${names[getGroup(from).antilink]}`,
          '',
          `${prefix}antilink wa  - delete karein link group WhatsApp`,
          `${prefix}antilink all - delete karein sab link`,
          `${prefix}antilink off - band karein`
        ].join('\n')
      )
    }

    if (mode !== 'off' && !isBotAdmin) {
      return reply('Bot ko Group Admin banayein group pehle taake sakta hai delete kar raha paigham.')
    }

    setGroup(from, { antilink: mode })
    await reply(`Antilink: ${names[mode]}.`)
  }
}
