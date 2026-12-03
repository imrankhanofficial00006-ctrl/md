// cr: Abdul MD
const fx = require('../../lib/textfx')
const { getQuotedText } = require('../../lib/utils')

module.exports = {
  name: 'mock',
  command: ['mock', 'spongebob'],
  category: 'tools',
  desc: 'Tabdeel karein text toh gaya aLtErNaTiNg',
  usage: '<teks>',
  run: async ({ msg, text, prefix, reply }) => {
    const input = (text || getQuotedText(msg)).trim()
    if (!input) return reply(`Text likhein (ya reply paigham).\nMisaal: ${prefix}mock ye example text`)
    if (input.length > 1500) return reply('Text bohot lamba hai (Max 1500 Character).')
    return reply(fx.mock(input))
  }
}
