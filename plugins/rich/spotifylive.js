// cr: Abdul MD
// rich/spotifylive — Spotify LIVE: talash karein & PLAY KAREIN gana seedha mein Card WhatsApp + Lyrics sinkron (audio ditanam mein Card)
const { spotifyLive } = require('../../lib/livecmd')
module.exports = {
  name: 'spotifylive', command: ['spotifylive', 'spotlive'], category: 'rich', desc: 'Talash karein & play karein gana Spotify seedha mein Card WhatsApp',
  usage: '<unwan gana|link track>', run: (ctx) => spotifyLive(ctx)
}
