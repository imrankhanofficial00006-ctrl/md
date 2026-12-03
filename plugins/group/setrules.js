// cr: Abdul MD
const rules = require('../../lib/rules')

module.exports = {
  name: 'setrules',
  command: ['setrules', 'setaturan'],
  category: 'group',
  desc: 'Set karein qawaneen group (delete karein ke sath .setrules delete karein)',
  usage: '<text qawaneen> | delete karein',
  admin: true,
  run: async ({ from, text, prefix, reply }) => {
    if (!text) return reply(`Likhein aturannya.\nMisaal:\n${prefix}setrules 1. Aapas mein menghormati\n2. Forbidden spam`)
    if (['hapus', 'reset', 'delete'].includes(text.toLowerCase())) {
      return reply(rules.clear(from) ? 'Rules Group deleted.' : 'Is Group ke paas abhi nahi hai Rules.')
    }
    if (text.length > 2000) return reply('Qawaneen bohot lamba hai. Max 2000 Character.')
    rules.set(from, text)
    await reply(`✅ Qawaneen group save hota hai. Member sakta hai melihatnya ke sath ${prefix}rules`)
  }
}
