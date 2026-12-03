// cr: Abdul MD
const { pick } = require('../../lib/game')

module.exports = {
  name: 'pilih',
  command: ['pilih', 'pick'],
  category: 'fun',
  desc: 'Bot memilihkan ghalat ek Option',
  usage: 'a | b | c',
  run: async ({ text, prefix, reply }) => {
    const options = text.split(/\s*(?:\||,|\batau\b)\s*/i).map((s) => s.trim()).filter(Boolean)
    if (options.length < 2) return reply(`Dein Min 2 Options.\nMisaal: ${prefix}chunein eat | sleep | Game khelein`)
    await reply(`Main chunein: *${pick(options)}*`)
  }
}
