// cr: Abdul MD
const zt = require("../../lib/adapter/zt.js")

module.exports = {
  name: 'stalkgc',
  command: ['stalkgc', 'stalkgroup'],
  category: 'tools',
  emoji: '👥',
  desc: 'Dekhein info group WhatsApp se link undangannya',
  usage: '<link group>',
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const code = (zt.input(msg, args).match(/chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i) || [])[1]
    if (!code) return reply(`Link daalein group WhatsApp.\nMisaal: ${prefix}stalkgc https://chat.whatsapp.com/xxxx`)
    await reply('⏳ Read karta hai info group...')
    try {
      const r = await sock.groupGetInviteInfo(code)
      const owner = r.owner ? `@${r.owner.split('@')[0].split(':')[0]}` : 'Disembunyikan'
      const made = r.creation ? new Date(r.creation * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'
      await zt.profileCard(sock, from, msg, {
        icon: '👥', eyebrow: 'Group Info', name: r.subject, sub: `${zt.n(r.size)} Member`, text: r.desc || '',
        rows: [['Pembuat', owner], ['Dibuat', made], ['Anggota', zt.n(r.size)], ['ID', r.id], ['Link', `https://chat.whatsapp.com/${code}`]],
        copy: [{ label: 'Copy karein link', value: `https://chat.whatsapp.com/${code}` }]
      })
    } catch (err) {
      console.log('[STALKGC]', err.message)
      await reply('❌ Nakaam read karta hai group. Link shayad ho chuka Expired, mein-reset, ya cancelled admin.')
    }
  }
}
