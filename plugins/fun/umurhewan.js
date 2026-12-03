// cr: Abdul MD
module.exports = {
  name: 'umurhewan', command: ['umurhewan', 'umurkucing', 'umuranjing'], category: 'fun', emoji: '🐾', desc: 'Convert Age Cat/Dog ke Age insaan', usage: '<kucing|anjing> <umur saal>',
  run: async ({ command, args, prefix, reply }) => {
    let jenis = (args[0] || '').toLowerCase(); let u = Number(String(args[1] || args[0] || '').replace(',', '.'))
    if (command === 'umurkucing') { jenis = 'Cat'; u = Number(String(args[0]).replace(',', '.')) }
    if (command === 'umuranjing') { jenis = 'Dog'; u = Number(String(args[0]).replace(',', '.')) }
    if (!['kucing', 'anjing'].includes(jenis) || !(u > 0 && u <= 40)) return reply(`Misaal: ${prefix}umurhewan Cat 3\nya ${prefix}umuranjing 5`)
    const h = jenis === 'kucing' ? (u <= 1 ? u * 15 : u <= 2 ? 15 + (u - 1) * 9 : 24 + (u - 2) * 4) : (u <= 1 ? u * 15 : u <= 2 ? 15 + (u - 1) * 9 : 24 + (u - 2) * 5)
    await reply(`🐾 *AGE ${jenis.toUpperCase()}*\n\n▬ *Age Animal:* ${u} saal\n▬ *Setara insaan:* ±${Math.round(h)} saal\n_Perkiraan General, har ras different._`)
  }
}
