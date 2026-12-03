// cr: Abdul MD
const fx = require('../../lib/textfx')
const { getQuotedText } = require('../../lib/utils')

module.exports = {
  name: 'morse',
  command: ['morse', 'sandi'],
  category: 'tools',
  desc: 'Text ⇄ code morse (automatic Detected)',
  usage: '<text | kode morse>',
  run: async ({ msg, text, prefix, reply }) => {
    const input = (text || getQuotedText(msg)).trim()
    if (!input) return reply(`Text likhein (ya reply paigham).\nMisaal: ${prefix}morse Salam World`)
    if (input.length > 1500) return reply('Text bohot lamba hai (Max 1500 Character).')
    return reply(fx.isMorse(input) ? `🔤 ${fx.fromMorse(input)}` : `📡 ${fx.toMorse(input)}`)
  }
}
