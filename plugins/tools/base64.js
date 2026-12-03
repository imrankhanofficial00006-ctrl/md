// cr: Abdul MD
module.exports = {
  name: 'base64',
  command: ['base64', 'b64'],
  category: 'tools',
  desc: 'Encode / decode Base64',
  usage: 'enc|dec <text>',
  run: async ({ args, prefix, reply }) => {
    const mode = (args[0] || '').toLowerCase()
    const text = args.slice(1).join(' ')
    if (!['enc', 'dec'].includes(mode) || !text) {
      return reply(`Misaal:\n${prefix}base64 enc Salam World\n${prefix}base64 dec aGFsbyBkdW5pYQ==`)
    }
    if (mode === 'enc') return reply(Buffer.from(text, 'utf8').toString('base64'))

    if (!/^[A-Za-z0-9+/=_-]+$/.test(text)) return reply('Text nahi hai Base64 jo valid.')
    await reply(Buffer.from(text, 'base64').toString('utf8'))
  }
}
