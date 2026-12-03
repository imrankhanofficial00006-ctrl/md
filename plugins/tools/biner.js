// cr: Abdul MD
const fx = require('../../lib/textfx')
const { getQuotedText } = require('../../lib/utils')

module.exports = {
  name: 'biner',
  command: ['biner', 'binary'],
  category: 'tools',
  desc: 'Text ⇄ biner 8-bit (automatic Detected)',
  usage: '<text | biner>',
  run: async ({ msg, text, prefix, reply }) => {
    const input = (text || getQuotedText(msg)).trim()
    if (!input) return reply(`Text likhein (ya reply paigham).\nMisaal: ${prefix}biner Salam`)
    if (input.length > 1500) return reply('Text bohot lamba hai (Max 1500 Character).')
    if (fx.isBinary(input)) { const r = fx.fromBinary(input); return reply(r ? `🔤 ${r}` : 'Biner zaroori kelompok 8 digit dipisah spasi.') }
    return reply(fx.toBinary(input))
  }
}
