// cr: Abdul MD — .repeat command (Sirf paigham repeat karega, baghair naam ya extra card ke)
// Istemal: .repeat <count> <paigham>
'use strict'

const MAX_COUNT = 1000
const DELAY_MS = 1500
const MAX_RETRIES = 3

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const running = new Set()

module.exports = {
  name: 'repeat',
  command: ['repeat'],
  category: 'fun',
  plain: true,
  desc: 'Kisi bhi paigham ko sirf text ke taur par (baghair naam ke) 1000 dafa nahi repeat karein',
  usage: '.repeat 5 Salam',
  run: async ({ reply, args, sock, from, msg }) => {
    if (!/^\d+$/.test(args[0] || '')) {
      return reply('⚠️ Format ghalat hai.\nMisaal: *.repeat 5 Salam*')
    }

    const count = Math.min(parseInt(args[0], 10), MAX_COUNT)
    if (count < 1) {
      return reply('⚠️ Count kam az kam 1 hona chahiye.')
    }

    const text = args.slice(1).join(' ').trim()
    if (!text) return reply('⚠️ Repeat karne ke liye koi paigham likhein.')

    if (running.has(from)) {
      return reply('⏳ Is chat mein pehle se ek repeat chal raha hai, uske khatam hone ka intezar karein.')
    }
    running.add(from)

    let sentCount = 0
    try {
      for (let i = 0; i < count; i++) {
        let sent = false
        for (let attempt = 1; attempt <= MAX_RETRIES && !sent; attempt++) {
          try {
            // Sirf khalis paigham bhejein — koi naam, quote ya rich card nahi
            await sock.sendMessage(from, { text })
            sent = true
          } catch {
            if (attempt < MAX_RETRIES) await sleep(2000 * attempt)
          }
        }

        if (!sent) {
          await reply(`⚠️ ${sentCount}/${count} paighamat ke baad ruk gaya (send nakaam).`)
          return
        }

        sentCount++
        if (i < count - 1) await sleep(DELAY_MS)
      }

      // Sirf ✅ reaction dein taake chat mein extra text na aaye
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } }).catch(() => {})
    } finally {
      running.delete(from)
    }
  }
}
