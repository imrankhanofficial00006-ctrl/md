// cr: Abdul MD
// .audiosticker / .asticker / .stikaudio — abhi use karta hai Audio Sticker V2 (lib/audiosticker2.js).
// Fps dijaga, supporting video ya audio + tasveer/Sticker, Option -full|-square|-circle|-avatar.
// Command V2 seedha Fixed maujood hai: .audiosticker2 / .as2 (plugins/sticker/audiosticker2.js), bhejein ke Channel: .as2ch
'use strict'
const { execute } = require('../../lib/audiosticker2')

module.exports = {
  name: 'audiosticker',
  command: ['audiosticker', 'asticker', 'stikaudio'],
  category: 'sticker',
  emoji: '🔊',
  desc: 'Audio sticker (V2): video / audio + tasveer, fps dijaga',
  usage: 'reply video + .audiosticker [second 1-50] [-full|-square|-circle] [-avatar] | reply audio phir reply tasveer/Sticker + .audiosticker',
  selfReact: true,
  run: async (ctx) => execute({ ...ctx, jid: ctx.from })
}
