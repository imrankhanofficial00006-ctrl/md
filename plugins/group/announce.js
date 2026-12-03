// cr: Abdul MD
'use strict'
module.exports = {
  name: 'announce',
  command: ['announce', 'elaan'],
  category: 'group',
  emoji: '📢',
  desc: 'Group mein khubsurat style mein sab members ko tag kar ke elaan karein',
  usage: '<paigham>',
  group: true,
  admin: true,
  run: async ({ sock, from, text, prefix, reply, groupMetadata }) => {
    const msgText = (text || '').trim()
    if (!msgText) return reply(`Elaan ka paigham likhein.\nMisaal: *${prefix}elaan Aaj raat 9 baje tournament hoga!*`)
    const meta = groupMetadata || await sock.groupMetadata(from).catch(() => null)
    const mentions = (meta?.participants || []).map(p => p.id)
    const card = [
      '╭───「 📢 *GROUP ELAAN* 」───╮',
      '',
      msgText,
      '',
      '╰───「 *Abdul MD* 」───╯'
    ].join('\n')
    await sock.sendMessage(from, { text: card, mentions })
  }
}
