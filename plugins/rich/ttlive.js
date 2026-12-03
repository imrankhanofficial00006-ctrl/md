// cr: Abdul MD
// rich/ttlive — TikTok LIVE: talash karein & WATCH KAREIN video TikTok seedha mein Card WhatsApp (video ditanam mein Card)
const { ttLive } = require('../../lib/livecmd')
module.exports = {
  name: 'ttlive', command: ['ttlive', 'tiktoklive'], category: 'rich', desc: 'Talash karein & watch karein video TikTok seedha mein Card WhatsApp',
  usage: '<kata key|link tiktok>', run: (ctx) => ttLive(ctx)
}
