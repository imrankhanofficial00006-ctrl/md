// cr: Abdul MD
// Sticker Reply (owner): save karein Sticker bohot, phir bhejein ke paigham kahan pun ke sath .stikerbalas.
// Sengaja Nahi repeat kar raha hai bhejein ya delete kar raha trail; Sticker bheja gaya bohot ke taur par Reply normal.
const fs = require('fs')
const path = require('path')
const { getMedia } = require('../../lib/utils')

const FILE = path.join(__dirname, '..', '..', 'database', 'stiker-balas.webp')

function quotedOf(msg) {
  const ci = msg?.message?.extendedTextMessage?.contextInfo
    || msg?.message?.imageMessage?.contextInfo
    || msg?.message?.stickerMessage?.contextInfo
    || msg?.message?.videoMessage?.contextInfo
  if (!ci?.quotedMessage || !ci.stanzaId) return null
  return {
    key: { remoteJid: ci.remoteJid || undefined, id: ci.stanzaId, participant: ci.participant, fromMe: false },
    message: ci.quotedMessage
  }
}

module.exports = {
  name: 'stikerbalas',
  command: ['stikerbalas', 'setstikerbalas', 'delstikerbalas'],
  category: 'owner',
  desc: 'Save karein Sticker phir bhejein bohot ke taur par Reply ke paigham (owner)',
  usage: 'reply Sticker: .setstikerbalas | reply paigham: .stikerbalas | .delstikerbalas',
  owner: true,
  run: async ({ sock, msg, from, command, reply }) => {
    try {
      if (command === 'delstikerbalas') {
        if (!fs.existsSync(FILE)) return reply('Abhi nahi maujood hai Sticker Reply jo save hota hai.')
        fs.rmSync(FILE, { force: true })
        return reply('✅ Sticker Reply delete kiya gaya.')
      }

      if (command === 'setstikerbalas') {
        const st = await getMedia(sock, msg, ['stickerMessage']).catch(() => null)
        if (!st?.buffer) return reply('Reply ek Sticker, phir type karein *.setstikerbalas*.')
        fs.mkdirSync(path.dirname(FILE), { recursive: true })
        fs.writeFileSync(FILE, st.buffer)
        return reply('✅ Sticker Reply save hota hai. Paigham ko reply karein kahan pun phir type karein *.stikerbalas* ke liye mengirimnya.')
      }

      // stikerbalas
      if (!fs.existsSync(FILE)) return reply('Abhi nahi maujood hai Sticker Reply. Save karein pehle ke sath *.setstikerbalas* (reply Sticker).')
      const target = quotedOf(msg)
      if (!target) return reply('Paigham ko reply karein jo chahte hain replied ke sath Sticker, phir type karein *.stikerbalas*.')
      await sock.sendMessage(from, { sticker: fs.readFileSync(FILE) }, { quoted: target })
    } catch (e) {
      console.log('[STIKERBALAS] error:', e && e.stack || e)
      return reply(`❌ Nakaam: ${String(e && e.message || e).slice(0, 160)}`)
    }
  }
}
