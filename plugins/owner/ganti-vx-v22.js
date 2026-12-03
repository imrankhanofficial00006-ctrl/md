// cr: Abdul MD
// owner/badlein-vx-v22 — ek file: metadata + code feature (gabungan se engine1/plugins/owner/badlein-vx-v22.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ganti-vx-v22.jpg",
  "command": [
    "ganti-vx-v22.jpg",
    "gantivxv22",
    "setvxv22"
  ],
  "category": "owner",
  "desc": "change karein Image vx-v22.jpg",
  "usage": ".ganti-vx-v22.jpg (reply/send karein Image ya URL)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/ganti-vx-v22", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-vx-v22.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { uploadToCatbox } = require("../../lib/ext/src/lib/uploader.js")
  
  const pluginConfig = {
  name: 'ganti-vx-v22.jpg',
  alias: ['gantivxv22', 'setvxv22'],
  category: 'owner',
  description: 'Badlein tasveer vx-v22.jpg',
  usage: '.badlein-vx-v22.jpg (reply/bhejein tasveer ya URL)',
  example: '.ganti-vx-v22.jpg',
  isOwner: true,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true
  }
  
  const KEYS = ['images/vx-v22']
  const LABEL = 'vx-v22.jpg'
  
  async function handler(m, { sock }) {
  const arg = (m.args?.[0] ? String(m.args[0]) : '').trim()
  
  if (arg.toLowerCase() === 'reset') {
      KEYS.forEach(key => hsAsset.setUrl(key, ''))
      return m.reply(`✅ *Kamyab*\n\n> Override URL ${LABEL} delete kiya gaya.\n> Tasveer wapis use kar raha hai URL default config.js.`)
  }
  
  if (/^https?:\/\//i.test(arg)) {
      KEYS.forEach(key => hsAsset.setUrl(key, arg))
      return m.reply(`✅ *Kamyab*\n\n> ${LABEL} kamyab change kiya ja sakta hai.\n> URL: ${arg}`)
  }
  
  const quoted = m.quoted
  const isImage = m.isImage || quoted?.type === 'imageMessage'
  
  if (!isImage) {
      return m.reply(
          `🖼️ *Badlein ${LABEL.toUpperCase()}*\n\n` +
          '> Send karein/reply Image ya meherbani kar ke URL dein Image.\n' +
          '> Reset: .ganti-vx-v22.jpg reset'
      )
  }
  
  try {
      await m.react('🕕')
  
      let buffer
      if (quoted && (quoted.isMedia || quoted.type === 'imageMessage')) {
          buffer = await quoted.download()
      } else if (m.isMedia || m.isImage) {
          buffer = await m.download()
      }
  
      if (!buffer) {
          await m.react('❌')
          return m.reply('❌ Nakaam download kar raha tasveer.')
      }
  
      const hostedUrl = await uploadToCatbox(buffer, LABEL)
  
      if (!hostedUrl || !/^https?:\/\//i.test(hostedUrl)) {
          throw new Error('Upload Catbox nahi menghasilkan URL jo valid.')
      }
  
      KEYS.forEach(key => hsAsset.setUrl(key, hostedUrl))
  
      await m.react('✅')
      return m.reply(
          `✅ *Kamyab*\n\n` +
          `> Tasveer ${LABEL} kamyab change kiya ja sakta hai.\n` +
          `> URL: ${hostedUrl}\n` +
          '> URL override dikelola ki taraf se System asset bot.'
      )
  } catch (error) {
      await m.react('❌')
      return m.reply(`❌ *ERROR*\n\n> ${error.message}`)
  }
  
  }
  
  module.exports = {
  config: pluginConfig,
  handler
  }
  return module.exports
})
