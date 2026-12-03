// cr: Abdul MD
const { shuffle, pick } = require('../../lib/fx')
const { getUser, save } = require('../../lib/db')
const W = ['komputer', 'School', 'khush', 'Library', 'indonesia', 'Sun', 'Family', 'petualang', 'Food', 'Phone', 'Rainbow', 'University', 'Airplane', 'Mountain', 'kebudayaan', 'Sports', 'internet', 'Best Friend', 'kemerdekaan', 'jendela']
const games = new Map() // chat -> {word, exp}
module.exports = {
  name: 'anagram', command: ['anagram', 'acakkata'], category: 'game', emoji: '🔠', desc: 'Susun Letter Random toh Word. Jawab ke sath .anagram <jawab>', usage: '[jawaban]',
  run: async ({ from, sender, args, prefix, reply }) => {
    const g = games.get(from)
    if (g && Date.now() > g.exp) games.delete(from)
    if (args.length && games.has(from)) {
      const cur = games.get(from)
      if (args.join('').toLowerCase() === cur.word) {
        games.delete(from)
        const u = getUser(sender); const win = 5000 + cur.word.length * 1000; u.money += win; u.exp += 500; save()
        return reply(`✅ *Sahi!* Word: *${cur.word}*\n▬ *Reward:* Rp${win.toLocaleString('id-ID')}\n▬ *EXP:* +500`)
      }
      return reply('❌ Abhi nahi exact, koshish karein dobara!')
    }
    const word = pick(W)
    let scr = word
    for (let i = 0; i < 6 && scr === word; i++) scr = shuffle([...word]).join('')
    games.set(from, { word, exp: Date.now() + 120000 })
    await reply(`🔠 *ANAGRAM*\n\nSusun Letter ye toh Word:\n『 *${scr.toUpperCase().split('').join(' ')}* 』\n\n▬ *Hint:* ${word.length} Letter, diawali "${word[0].toUpperCase()}"\n_Jawab ke sath ${prefix}anagram <jawab> mein 2 minute._`)
  }
}
