// cr: Abdul MD
const { shuffle, pick, userOf } = require('../../lib/fx')
module.exports = {
  name: 'siapa', command: ['siapa', 'siapayang', 'randomtag', 'acakmember'], category: 'group', emoji: '🎯', desc: 'Select karein member Random: "kaun jo sab se ..." ya tag N member Random', usage: '<sawal> | randomtag <jumlah>',
  group: true,
  run: async ({ sock, msg, from, sender, command, args, text, prefix, reply }) => {
    const meta = await sock.groupMetadata(from)
    const ids = meta.participants.map((p) => p.id).filter((id) => userOf(id) !== userOf(sock.user?.id))
    if (command === 'randomtag' || command === 'acakmember') {
      const n = Math.max(1, Math.min(15, parseInt(args[0], 10) || 3))
      const sel = shuffle(ids).slice(0, n)
      return sock.sendMessage(from, { text: `🎲 *${sel.length} MEMBER SELECTED*\n\n${sel.map((j, i) => `${i + 1}. @${userOf(j)}`).join('\n')}`, mentions: sel }, { quoted: msg })
    }
    if (!text) return reply(`Misaal: ${prefix}kaun jo sab se aksar telat?`)
    const j = pick(ids)
    const lead = pick(['Menurut ramalan bot,', 'Ke baad calculated ke sath teliti,', 'Nahi diragukan dobara,', 'Hasil voting semesta:'])
    await sock.sendMessage(from, { text: `🎯 *KAUN Jo SAB SE...*\n\n❓ ${text.replace(/^yang\s+/i, '')}\n\n${lead} jawabannya hai 👉 @${userOf(j)}\n_Bercanda ya, mat emotional!_`, mentions: [j] }, { quoted: msg })
  }
}
