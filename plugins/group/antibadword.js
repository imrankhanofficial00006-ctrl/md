// cr: Abdul MD
const { getGroup, setGroup } = require('../../lib/groups')

module.exports = {
  name: 'antibadword',
  command: ['antibadword', 'antitoxic'],
  category: 'group',
  desc: 'Delete karein paigham contains Word terlarang',
  usage: 'on|off|add <kata>|del <kata>|list',
  admin: true,
  run: async ({ from, args, prefix, isBotAdmin, reply }) => {
    const g = getGroup(from)
    const words = g.badwords || []
    const sub = (args[0] || '').toLowerCase()
    const word = args.slice(1).join(' ').toLowerCase().trim()

    if (sub === 'on') {
      if (!isBotAdmin) return reply('Bot ko Group Admin banayein group pehle taake sakta hai delete kar raha paigham.')
      if (!words.length) return reply(`List Word abhi bhi khali. Add karein pehle: ${prefix}antibadword add <kata>`)
      setGroup(from, { badword: true })
      return reply('Antibadword on.')
    }
    if (sub === 'off') {
      setGroup(from, { badword: false })
      return reply('Antibadword turned OFF.')
    }
    if (sub === 'add') {
      if (!word) return reply(`Misaal: ${prefix}antibadword add Word`)
      if (words.includes(word)) return reply('Word wo ho chuka maujood hai mein list.')
      setGroup(from, { badwords: [...words, word] })
      return reply(`Word shamil kiya gaya. Total ${words.length + 1} kata.`)
    }
    if (sub === 'del') {
      if (!words.includes(word)) return reply('Word wo nahi maujood hai mein list.')
      setGroup(from, { badwords: words.filter((w) => w !== word) })
      return reply('Word delete kiya gaya se list.')
    }
    if (sub === 'list') return reply(words.length ? `*WORD TERLARANG*\n\n${words.map((w, i) => `${i + 1}. ${w}`).join('\n')}` : 'List Word abhi bhi empty hai.')

    await reply(
      [
        '*ANTIBADWORD*',
        `Status: ${g.badword ? 'Active' : 'Dead'} (${words.length} kata)`,
        '',
        `${prefix}antibadword add <kata>`,
        `${prefix}antibadword del <kata>`,
        `${prefix}antibadword list`,
        `${prefix}antibadword on | off`,
        '',
        'Pelanggar: pesan dihapus + warn, kick otomatis di batas warn.'
      ].join('\n')
    )
  }
}
