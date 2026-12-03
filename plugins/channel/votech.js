// cr: Abdul MD
// .votech — Channel Poll Voter alias (English, Abdul MD Branding, Zero Channel Links)
'use strict'
const votepoll = require('./votepoll.js')

module.exports = {
  name: 'votech',
  command: ['votech', 'votesaluran'],
  category: 'channel',
  emoji: '🗳️',
  desc: 'Vote on a WhatsApp Channel poll post',
  usage: '<channel_post_link> <option_number>',
  owner: true,
  plain: true,
  selfReact: true,
  run: async (ctx) => votepoll.run(ctx)
}
