// cr: Abdul MD
// Text-to-Speech MP3 Voice Generator (.tts [lang] <text>) — Supports ur, hi, en, ar
'use strict'
const axios = require('axios')

module.exports = {
  name: 'tts',
  command: ['tts', 'voicegen'],
  category: 'tools',
  emoji: '🗣️',
  plain: true,
  desc: 'Kisi bhi text ko real Voice Audio (MP3) mein convert karein (ur, hi, en, ar)',
  usage: '[ur|hi|en|ar] <text>',
  run: async ({ sock, from, msg, args, text, prefix, reply }) => {
    const p = prefix || '.'
    if (!text) return reply(`⚠️ Text likhein.\n*Example:* \`${p}tts Assalam o Alaikum\` ya \`${p}tts en Hello Abdul\``)
    let lang = 'ur'
    let phrase = text.trim()
    if (/^(ur|hi|en|ar|id|fr|es|tr)$/i.test(args[0] || '') && args.length > 1) {
      lang = args[0].toLowerCase()
      phrase = args.slice(1).join(' ').trim()
    }
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(lang)}&client=tw-ob&q=${encodeURIComponent(phrase.slice(0, 200))}`
      const r = await axios.get(url, {
        responseType: 'arraybuffer',
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 15000
      })
      const buf = Buffer.from(r.data)
      if (buf.length < 500) throw new Error('Audio empty')
      const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
      await rawSend(from, { audio: buf, mimetype: 'audio/mpeg', ptt: true }, { quoted: msg })
    } catch {
      return reply('❌ Voice generate karne mein Error aa gaya, chhota text likh kar dobara try karein.')
    }
  }
}
