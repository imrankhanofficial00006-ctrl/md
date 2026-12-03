// cr: Abdul MD
const { userOf } = require('../../lib/utils')

const last = new Map() // anti-spam Report

module.exports = {
  name: 'report',
  command: ['report', 'lapor', 'bug', 'saran'],
  category: 'info',
  desc: 'Bhejein Report bug/suggestion Owner ko',
  usage: '<pesan>',
  run: async ({ sock, from, sender, isGroup, text, config, prefix, reply }) => {
    if (text.length < 5) return reply(`Likhein laporanmu.\nMisaal: ${prefix}report feature ssweb nahi Road`)
    if (text.length > 1000) return reply('Report Max 1000 Character.')

    const wait = (last.get(sender) || 0) + 60000 - Date.now()
    if (wait > 0) return reply(`Intezar karein ${Math.ceil(wait / 1000)} second pehle bhej raha Report dobara.`)
    last.set(sender, Date.now())

    let where = 'chat Private'
    if (isGroup) {
      try { where = `Group ${(await sock.groupMetadata(from)).subject}` } catch { where = 'Group' }
    }
    await sock.sendMessage(`${config.ownerNumber}@s.whatsapp.net`, {
      text: `📩 *REPORT Naya*\n\n▬ *Se:* @${userOf(sender)}\n▬ *Location:* ${where}\n\n${text}`,
      mentions: [sender]
    })
    await reply('Laporanmu ho chuka bheja gaya Owner ko. Shukriya!')
  }
}
