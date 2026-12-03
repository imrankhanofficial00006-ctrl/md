// cr: Abdul MD
// .ytplay / .ytp — YouTube Play with Multi-API fallback
'use strict'
const play = require('./play')

module.exports = {
  name: 'ytplay',
  command: ['ytplay', 'ytp'],
  category: 'downloader',
  emoji: '🎧',
  desc: 'YouTube se gaana search kar ke MP3 bhejein',
  usage: '<song name / link>',
  run: async (ctx) => play.run(ctx)
}
