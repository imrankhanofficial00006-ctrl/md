// cr: Abdul MD
// tts/ttsprabowo — ek file: metadata + code feature (gabungan se engine1/plugins/tts/ttsprabowo.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ttsprabowo",
  "command": [
    "ttsprabowo"
  ],
  "category": "tools",
  "desc": "Text-to-speech use karein Audio Prabowo",
  "usage": ".ttsprabowo <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tts").split('\\').join('/')
module.exports = __hm.plugin("tts/ttsprabowo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ttsprabowo.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ‎✧ Name    : ttsprabowo
  ‎✧ Category: tools
  **/
  
  const axios = require('axios')
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'ttsprabowo',
      alias: [],
      category: 'tools',
      description: 'Text-to-speech istemal karein awaz Prabowo',
      usage: '.ttsprabowo <text>',
      example: '.ttsprabowo Subah Bakhair People Indonesia',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  // Cache voice_id "prabowo" taake nahi nembak endpoint talash har baar dipanggil
  let _cachedVoiceId = null
  
  async function resolveVoiceId(apiKey) {
      if (_cachedVoiceId) return _cachedVoiceId
  
      const { data } = await axios.get('https://api.fish.audio/model', {
          headers: { Authorization: `Bearer ${apiKey}` },
          params: {
              title: 'prabowo',
              page_size: 5,
              sort_by: 'task_count'
          },
          timeout: 15000
      })
  
      const items = data?.items || data?.data?.items || []
      if (!items.length) throw new Error('Voice "prabowo" nahi mila mein Fish Audio')
  
      _cachedVoiceId = items[0].id || items[0]._id
      return _cachedVoiceId
  }
  
  async function handler(m, { sock }) {
      // Lein text se argumen, ya se paigham jo mein-quote agar khali
      let text = m.text?.trim()
      if (!text && m.quoted?.text) text = m.quoted.text
  
      if (!text) {
          return m.reply(
              `📦 *ᴛᴛs ᴘʀᴀʙᴏᴡᴏ* 🎤\n\n` +
              `> Text likhein jo chahte hain diucapkan pehle~ ✨\n\n` +
              `> ${m.prefix}ttsprabowo <text>\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> ${m.prefix}ttsprabowo Subah bakhair People Indonesia`
          )
      }
  
      const apiKey = config.APIkey?.fishaudio
      if (!apiKey) {
          return m.reply(
              `❌ *Fish Audio API key abhi nahi di-set*\n\n` +
              `> Tambahin \`APIkey.fishaudio\` mein config.js pehle ya~`
          )
      }
  
      await m.react('🕕')
  
      try {
          const referenceId = await resolveVoiceId(apiKey)
  
          const { data } = await axios.post(
              'https://api.fish.audio/v1/tts',
              { text, reference_id: referenceId },
              {
                  headers: {
                      Authorization: `Bearer ${apiKey}`,
                      model: 's2.1-pro-free',
                      'Content-Type': 'application/json'
                  },
                  responseType: 'arraybuffer',
                  timeout: 30000
              }
          )
  
          await sock.sendMessage(m.chat, {
              audio: data,
              mimetype: 'audio/mpeg',
              ptt: false
          }, { quoted: m })
  
          await m.react('✅')
      } catch (error) {
          // Agar voice_id jo mein-cache pata chala ghalat/expired, reset taake searched repeat next call
          _cachedVoiceId = null
          console.error('[ttsprabowo] Error:', error)
          await m.react('❌')
          return m.reply(`❌ *TTS Nakaam!*\n\n> ${error.message.slice(0, 150)}`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
