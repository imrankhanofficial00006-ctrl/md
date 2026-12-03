// cr: Abdul MD
// QR Code Pairing Command — Send Scannable WhatsApp QR Image
'use strict'
const subbot = require('../../lib/subbot.js')

module.exports = {
  name: 'qrwa',
  command: ['qrwa', 'pairqr', 'connectqr'],
  category: 'premium',
  emoji: '📱',
  desc: 'QR Code scan kar ke apna WhatsApp Abdul MD se connect karein',
  usage: '[number]',
  run: async ({ sock, from, msg, sender, args, reply }) => {
    await reply('⏳ *QR Code tayar ho raha hai...* Thora intezar karein.')
    const num = (args[0] || '').trim()
    const res = await subbot.startConnect(sender, num, sock, { mode: 'qr' })
    if (!res.ok) return reply('❌ ' + res.error)
    if (res.alreadyLinked) return reply('✅ Aap ka WhatsApp pehle se connected hai!')
    if (!res.qrDataUrl) return reply('❌ QR Code generate nahi ho saka, dobara koshish karein.')

    const base64 = res.qrDataUrl.replace(/^data:image\/png;base64,/, '')
    const imgBuf = Buffer.from(base64, 'base64')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, {
      image: imgBuf,
      caption: [
        '╭───「 📱 *WHATSAPP QR PAIR* 」───╮',
        '│ 1. Apna WhatsApp kholein → *Linked Devices*',
        '│ 2. *Link a Device* par click karein',
        '│ 3. Is QR Code ko foran scan karein!',
        `│ ⏱️ *Rule:* ${res.connectDays} din connected rehne par referral VALID hoga.`,
        '╰────────────────────────────────╯'
      ].join('\n')
    }, { quoted: msg })
  }
}
