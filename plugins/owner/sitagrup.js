// cr: Abdul MD
// owner/sitagrup — ek file: metadata + code feature (gabungan se engine7/plugins/owner/sitagrup.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sitagrup",
  "command": [
    "sitagrup",
    "kudeta"
  ],
  "category": "owner",
  "desc": "System pengambilalihan Group (Kudeta)",
  "usage": ".sitagrup",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/sitagrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sitagrup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'sitagrup',
      alias: ['kudeta'],
      category: 'owner',
      description: 'System pengambilalihan group (Kudeta)',
      usage: '.sitagrup',
      example: '.sitagrup set namagrup Pwned',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: false,
      isBotAdmin: true,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      let sitaCfg = db.setting('sitagrup') || {
          kickall: false,
          namagrup: 'OWNED BY OWNER',
          deskripsi: 'Is Group ho chuka disita.',
          katakata: '',
          katakataAktif: false
      }
  
      const args = m.args
      const action = args[0]?.toLowerCase()
      
      const ppPath = path.join(process.cwd(), 'database', 'sitagrup_pp.jpg')
  
      if (!action || action === 'status' || action === 'info' || action === 'help') {
          let statusMsg = `👑 *SYSTEM KUDETA Group*\n\n`
          statusMsg += `System ye memungkinkan owner ke liye fetch kar raha hai alih group taur par paksa ke sath ek command.\n\n`
          statusMsg += `*Settings Waqt Ye:*\n`
          statusMsg += `- Kick All: *${sitaCfg.kickall ? 'Active' : 'Inactive'}*\n`
          statusMsg += `- Naam Group: *${sitaCfg.namagrup}*\n`
          statusMsg += `- Tafseel: *${sitaCfg.deskripsi ? 'Ho chuka configured' : 'Empty'}*\n`
          statusMsg += `- Profile Photo: *${fs.existsSync(ppPath) ? 'Saved' : 'Abhi set nahi hua'}*\n`
          statusMsg += `- Quotes: *${sitaCfg.katakataAktif ? 'Active' : 'Inactive'}*\n\n`
          statusMsg += `*Command Settings:*\n`
          statusMsg += `- \`${m.prefix}sitagrup kickall on/off\`\n`
          statusMsg += `- \`${m.prefix}sitagrup set namagrup <naam>\`\n`
          statusMsg += `- \`${m.prefix}sitagrup set tafseel <text>\`\n`
          statusMsg += `- \`${m.prefix}sitagrup set pp\` (reply tasveer)\n`
          statusMsg += `- \`${m.prefix}sitagrup set katakata <text>\`\n`
          statusMsg += `- \`${m.prefix}sitagrup delete karein katakata\`\n\n`
          statusMsg += `*EKSEKUSI KUDETA:*\n`
          statusMsg += `Type karein \`${m.prefix}sitagrup ye\` ke liye start kar raha hai pengambilalihan group taur par paksa.`
  
          return m.reply(statusMsg)
      }
  
      if (action === 'ini') {
          m.react('🕕')
          await m.reply('🚨 *PROCESS KUDETA STARTED!* 🚨\n\n> Start kar raha hai Process pengambilalihan Group...')
  
          try {
              const groupMetadata = await sock.groupMetadata(m.chat)
              const participants = groupMetadata.participants
              const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net'
              const ownerId = m.sender
  
              const adminsToDemote = participants
                  .filter(p => p.admin && p.id !== botId && p.id !== ownerId)
                  .map(p => p.id)
  
              if (adminsToDemote.length > 0) {
                  await sock.groupParticipantsUpdate(m.chat, adminsToDemote, 'demote')
                  await new Promise(resolve => setTimeout(resolve, 2000))
              }
  
              if (sitaCfg.kickall) {
                  const membersToKick = participants
                      .filter(p => p.id !== botId && p.id !== ownerId)
                      .map(p => p.id)
  
                  for (let i = 0; i < membersToKick.length; i++) {
                      await sock.groupParticipantsUpdate(m.chat, [membersToKick[i]], 'remove')
                      await new Promise(resolve => setTimeout(resolve, 1500)) 
                  }
              }
  
              if (sitaCfg.namagrup) {
                  await sock.groupUpdateSubject(m.chat, sitaCfg.namagrup)
                  await new Promise(resolve => setTimeout(resolve, 1500))
              }
  
              if (sitaCfg.deskripsi) {
                  await sock.groupUpdateDescription(m.chat, sitaCfg.deskripsi)
                  await new Promise(resolve => setTimeout(resolve, 1500))
              }
  
              if (fs.existsSync(ppPath)) {
                  await sock.updateProfilePicture(m.chat, { url: ppPath })
                  await new Promise(resolve => setTimeout(resolve, 1500))
              }
  
              m.react('✅')
              
              if (sitaCfg.katakataAktif && sitaCfg.katakata) {
                  await sock.sendMessage(m.chat, { text: sitaCfg.katakata })
              } else {
                  await m.reply('✅ *KUDETA Kamyab!* Group ye abhi mukammal taur par maujood hai neeche kendalimu.')
              }
  
          } catch (error) {
              m.react('❌')
              m.reply(`❌ *Nakaam KAR RAHA HAI KUDETA*\n\n> Make sure karein bot rakhta hai Access admin bhara hua.\n> Error: ${error.message}`)
          }
          return
      }
  
      if (action === 'kickall') {
          const state = args[1]?.toLowerCase()
          if (state === 'on') {
              sitaCfg.kickall = true
              db.setting('sitagrup', sitaCfg)
              m.reply('✅ *Feature Kick All enabled ke liye Kudeta.*')
          } else if (state === 'off') {
              sitaCfg.kickall = false
              db.setting('sitagrup', sitaCfg)
              m.reply('✅ *Feature Kick All disabled ke liye Kudeta.*')
          } else {
              m.reply(`⚠️ *USAGE Ghalat*\n\n> Istemal karein: ${m.prefix}sitagrup kickall on/off`)
          }
          return
      }
  
      if (action === 'set') {
          const subAction = args[1]?.toLowerCase()
          if (!subAction) {
              return m.reply(`⚠️ *USAGE Ghalat*\n\n> Misaal:\n- ${m.prefix}sitagrup set namagrup <naam>\n- ${m.prefix}sitagrup set tafseel <text>\n- ${m.prefix}sitagrup set pp (reply tasveer)\n- ${m.prefix}sitagrup set katakata <text>`)
          }
  
          if (subAction === 'namagrup') {
              const newName = m.text.replace(/^(set\s+namagrup\s+)/i, '').trim()
              if (!newName || newName === m.text) return m.reply(`⚠️ Naam likhein group jo naya.`)
              sitaCfg.namagrup = newName
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Naam group kudeta configured ban gaya:* ${newName}`)
          } 
          else if (subAction === 'deskripsi') {
              const newDesc = m.text.replace(/^(set\s+deskripsi\s+)/i, '').trim()
              if (!newDesc || newDesc === m.text) return m.reply(`⚠️ Daalein tafseel group jo naya.`)
              sitaCfg.deskripsi = newDesc
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Tafseel group kudeta kamyab configured.*`)
          }
          else if (subAction === 'pp') {
              const qmsg = m.quoted || m
              if (qmsg.isImage || qmsg.mimetype?.startsWith('image/')) {
                  try {
                      const buffer = await qmsg.download()
                      fs.writeFileSync(ppPath, buffer)
                      m.reply(`✅ *Profile Photo kudeta kamyab save hota hai.*`)
                  } catch (e) {
                      m.reply(`❌ *Nakaam save kar raha hai tasveer.*`)
                  }
              } else {
                  m.reply(`⚠️ *Meherbani kar ke reply tasveer jo chahte hain banaya gaya ikon group waqt kudeta.*`)
              }
          }
          else if (subAction === 'katakata') {
              const newWords = m.text.replace(/^(set\s+katakata\s+)/i, '').trim()
              if (!newWords || newWords === m.text) return m.reply(`⚠️ Daalein Quotes jo hoga bheja gaya baad kudeta.`)
              sitaCfg.katakata = newWords
              sitaCfg.katakataAktif = true
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Quotes kamyab configured aur enabled.*\n\n> Text: ${newWords}`)
          }
          return
      }
  
      if (action === 'hapus') {
          const subAction = args[1]?.toLowerCase()
          if (subAction === 'katakata') {
              sitaCfg.katakataAktif = false
              db.setting('sitagrup', sitaCfg)
              m.reply(`✅ *Quotes baad kudeta kamyab disabled.*`)
          } else {
              m.reply(`⚠️ *USAGE Ghalat*\n\n> Istemal karein: ${m.prefix}sitagrup delete karein katakata`)
          }
          return
      }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
