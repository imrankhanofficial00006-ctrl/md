// cr: Abdul MD
// .as2ch — Audio Sticker V2 bheja gaya ke CHANNEL (owner). Link Channel mein start command, ya istemal karein Channel se .setch.
'use strict'
const ch = require('../../lib/channels')
const { execute } = require('../../lib/audiosticker2')

module.exports = {
  name: 'audiosticker2ch',
  command: ['as2ch', 'upch2sticker'],
  category: 'channel',
  emoji: '📣',
  desc: 'Bhejein audio sticker V2 ke Channel',
  usage: '[link Channel] [second] [-full|-square|-circle] [-avatar] (reply video / audio / tasveer)',
  owner: true,
  selfReact: true,
  run: async (ctx) => {
    const { sock, text, prefix, command, reply } = ctx
    try {
      ch.need(sock, 'newsletterMetadata')
      const t = await ch.pickTarget(sock, text)
      ch.assertCanPost(t)
      return await execute({ ...ctx, text: t.rest, jid: t.id, label: t.name })
    } catch (err) {
      console.log('[AS2CH]', err.message)
      return reply(`❌ ${ch.explain(err)}\nMisaal: ${prefix}${command} <link saluran> 20 -circle`)
    }
  }
}
