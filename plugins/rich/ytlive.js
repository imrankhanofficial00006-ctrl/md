// cr: Abdul MD
// rich/ytlive — YouTube LIVE: talash karein & PLAY KAREIN video/gana seedha mein Card WhatsApp (media ditanam mein Card, baghair tunnel/server relay)
const { ytLive } = require('../../lib/livecmd')
module.exports = {
  name: 'ytlive', command: ['ytlive'], category: 'rich', desc: 'Talash karein & play karein video/gana YouTube seedha mein Card WhatsApp',
  usage: '<unwan|link>  |  audio <unwan>', run: (ctx) => ytLive(ctx)
}
