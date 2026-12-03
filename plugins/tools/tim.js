// cr: Abdul MD
const { shuffle } = require('../../lib/fx')
module.exports = {
  name: 'tim', command: ['tim', 'bagitim', 'urutan', 'acakurutan'], category: 'tools', emoji: '👥', desc: 'Ke liye naam toh tim Random, ya Random order Turn', usage: 'tim <jumlah tim> nama1, nama2, ... | order nama1, nama2, ...',
  run: async ({ command, args, text, prefix, reply }) => {
    const urut = ['urutan', 'acakurutan'].includes(command)
    const k = urut ? 0 : parseInt(args[0], 10)
    const names = (urut ? text : args.slice(1).join(' ')).split(/[,\n]/).map((x) => x.trim()).filter(Boolean)
    if (names.length < 2 || (!urut && !(k >= 2 && k <= names.length))) return reply(urut ? `Misaal: ${prefix}order Andi, Budi, Citra, Dedi` : `Misaal: ${prefix}tim 2 Andi, Budi, Citra, Dedi, Eka`)
    if (names.length > 60) return reply('Max 60 naam.')
    const s = shuffle(names)
    if (urut) return reply(`🔀 *ORDER TURN*\n\n${s.map((n, i) => `${i + 1}. ${n}`).join('\n')}`)
    const teams = Array.from({ length: k }, () => [])
    s.forEach((n, i) => teams[i % k].push(n))
    await reply(`👥 *PEMBAGIAN TIM*\n\n${teams.map((t, i) => `*Tim ${i + 1}* (${t.length})\n${t.map((n) => `➥ ${n}`).join('\n')}`).join('\n\n')}`)
  }
}
