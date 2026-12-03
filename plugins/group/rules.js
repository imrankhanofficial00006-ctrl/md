// cr: Abdul MD
const rules = require('../../lib/rules')

module.exports = {
  name: 'rules',
  command: ['rules', 'aturan'],
  category: 'group',
  desc: 'Dekhein qawaneen group',
  group: true,
  run: async ({ from, prefix, reply }) => {
    const r = rules.get(from)
    if (!r) return reply(`Group ye abhi nahi ke paas hai qawaneen. Admin sakta hai mengaturnya ke sath ${prefix}setrules`)
    await reply(`📜 *Qawaneen Group*\n\n${r.text}`)
  }
}
