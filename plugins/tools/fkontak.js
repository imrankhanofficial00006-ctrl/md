// cr: Abdul MD
// tools/fkontak — ek file: metadata + code feature (gabungan se engine1/plugins/tools/fkontak.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "fkontak",
  "command": [
    "fkontak",
    "fcontact",
    "fvc"
  ],
  "category": "tools",
  "desc": "banayein fake contact card ke sath Name aur Number custom.",
  "usage": ".fkontak <nomor>,<nama>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/fkontak", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fkontak.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
      name: 'fkontak',
      alias: ['fcontact', 'fvc'],
      category: 'tools',
      description: 'Banayein fake contact card ke sath naam aur number custom.',
      usage: '.fkontak <number>,<naam>',
      example: '.fkontak 628123456789,Abdul MD',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          const spaceIdx = m.body.trim().indexOf(' ')
          if (spaceIdx === -1) {
              return m.reply(
                  `❓ *Istemal ka tareeqa:*\n\n` +
                  `> \`${m.prefix}fkontak <number>,<naam>\`\n\n` +
                  `*Contoh:*\n` +
                  `> \`${m.prefix}fkontak 628123456789,Abdul MD\``
              )
          }
  
          const argStr = m.body.trim().slice(spaceIdx + 1).trim()
          const commaIdx = argStr.indexOf(',')
  
          if (commaIdx === -1) {
              return m.reply(
                  `❌ Format ghalat hai!\n\n` +
                  `Istemal karein: \`${m.prefix}fkontak <number>,<naam>\`\n` +
                  `Example : \`${m.prefix}fkontak 628123456789,Abdul MD\``
              )
          }
  
          let nomor = argStr.slice(0, commaIdx).trim().replace(/[^0-9]/g, '')
          const nama = argStr.slice(commaIdx + 1).trim()
  
          if (!nomor || !nama) {
              return m.reply(`❌ *Ehh~* Number aur naam nahi ijazat khali~ 🥺`)
          }
  
          // Normalisasi number
          if (nomor.startsWith('0')) nomor = '62' + nomor.slice(1)
  
          const vcard =
              `BEGIN:VCARD\n` +
              `VERSION:3.0\n` +
              `FN:${nama}\n` +
              `ORG:;\n` +
              `TEL;type=CELL;type=VOICE;waid=${nomor}:+${nomor}\n` +
              `END:VCARD`
  
          await sock.sendMessage(m.chat, {
              contacts: {
                  displayName: nama,
                  contacts: [{ vcard }]
              }
          }, { quoted: m })
  
          m.react('✅')
  
      } catch (error) {
          console.error('fkontak error:', error)
          m.react('❌')
          await m.reply(`❌ Nakaam banayein Contact!\n\n> ${error.message}`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
