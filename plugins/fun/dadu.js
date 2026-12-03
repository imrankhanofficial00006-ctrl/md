// cr: Abdul MD
const { rand } = require('../../lib/game')

module.exports = {
  name: 'dadu',
  command: ['dadu', 'roll'],
  category: 'fun',
  desc: 'Lempar Dice (default 6 Side)',
  usage: '[sisi]',
  run: async ({ args, reply }) => {
    const sides = Math.min(Math.max(parseInt(args[0], 10) || 6, 2), 1000)
    await reply(`Dice ${sides} Side: *${rand(1, sides)}*`)
  }
}
