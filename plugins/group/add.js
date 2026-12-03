// cr: Abdul MD
const statusText = {
  200: 'Success! Add ho gaya',
  403: 'nahi kar sakte added seedha (privasi Account), send karein Invitation manual',
  408: 'naya sirf exit se Group',
  409: 'pehle se maujood hai Group mein'
}

module.exports = {
  name: 'add',
  command: ['add'],
  category: 'group',
  desc: 'Add karein member ke zariye number',
  usage: '628xxx',
  admin: true,
  botAdmin: true,
  run: async ({ sock, from, args, prefix, reply }) => {
    const numbers = args
      .map((a) => a.replace(/[^0-9]/g, ''))
      .map((n) => (n.startsWith('0') ? `62${n.slice(1)}` : n))
      .filter((n) => n.length >= 8 && n.length <= 15)

    if (!numbers.length) return reply(`Number likhein.\nMisaal: ${prefix}add 628123456789`)

    const res = await sock.groupParticipantsUpdate(
      from,
      numbers.map((n) => `${n}@s.whatsapp.net`),
      'add'
    )
    const lines = res.map(
      (r) => `• ${String(r.jid).split('@')[0]}: ${statusText[r.status] || `Failed (code ${r.status})`}`
    )
    await reply(lines.join('\n'))
  }
}
