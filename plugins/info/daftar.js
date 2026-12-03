// cr: Abdul MD
// .list / .unreg — pendaftaran user. Istemal hota hai saath .regis on (owner): waqt on, user mandatory list pehle.
const S = require("../../lib/adapter/core.js")

module.exports = {
  name: 'daftar',
  command: ['daftar', 'register', 'reg', 'verify', 'unreg'],
  category: 'info',
  desc: 'List ke taur par user bot (mandatory agar owner menyalakan .regis on)',
  usage: '',
  run: async ({ sender, command, reply }) => {
    if (command === 'unreg') return reply(S.unregister(sender) ? 'Pendaftaran aap deleted.' : 'Aapne abhi nahi Registered.')
    if (!S.register(sender)) return reply('Aap ho chuka Registered.')
    await reply('✅ Pendaftaran kamyab. Abhi aap sakta hai use karta hai bot.')
  }
}
