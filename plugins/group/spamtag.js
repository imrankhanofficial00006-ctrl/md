// cr: Abdul MD
// group/spamtag — ek file: metadata + code feature (gabungan se engine1/plugins/group/spamtag.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "spamtag",
  "command": [
    "spamtag",
    "spammention"
  ],
  "category": "group",
  "desc": "Spam tag ke user khaas (use karein | ke liye Amount sirf)",
  "usage": ".spamtag @user (ya .spamtag @user | Amount) (ya .spamtag @user Text)",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/spamtag", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/spamtag.js'
  const module = { exports: {} }; const exports = module.exports;
  // Plugin Spamtag Abdul MD Idol (Bot nahi reply kar raha hai khud khud)
  
  const { getConfig, isSelf } = require("../../lib/ext/config.js") // lein config
  
  const config = getConfig()
  
  const pluginConfig = {
      name: 'spamtag',
      alias: ['spammention'],
      category: 'group',
      description: 'Spam tag ke user khaas (istemal karein | ke liye Amount sirf)',
      usage: '.spamtag @user (ya .spamtag @user | Amount) (ya .spamtag @user text)',
      example: '.spamtag @user | 5 hai',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 15,
      energi: 3,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: false
  }
  
  async function handler(m, { sock }) {
      try {
          // Mat Process agar bot khud jo mein-mention
          if (m.mentionedJid?.some(jid => isSelf(jid))) {
              return m.reply(
  `╭━━━🌸〔 Abdul MD 𝐀𝐈 〕━━━⬣
  ┃ 💖 Senpai...
  ┃ ❌ Main nahi sakta hai di-spam 😳
  ┃ ⚠️ Mat spam main ya~
  ╰━━━━━━━━━━━━━━━━━⬣`
              )
          }
  
          let target = null
          let jumlah = 3 // default Amount spam
          let teks = '' // text izafi
  
          if (!m.mentionedJid || m.mentionedJid.length === 0) {
              return m.reply(
  `╭━━━🌸〔 Abdul MD 𝐀𝐈 〕━━━⬣
 ┃ ❌ Target nahi mila!
 ┃ 📌 Mandatory mention user
 ┃ ✨ Misaal: .spamtag @user ya .spamtag @user | 5
  ╰━━━━━━━━━━━━━━━━━⬣`
              )
          }
  
          target = m.mentionedJid[0]
  
          if (!target.includes('@')) target = `${target}@s.whatsapp.net`
  
          const nomor = target.replace(/@.*$/, '')
  
          // Lein body baghair prefix+command
          // Format sakta hai: .spamtag @user | 5 text
          //              .spamtag @user text
          //              .spamtag @user | 5
  
          // Delete karein sab mention se body agar zyada asaan diparse
          let bodyTanpaMention = m.body
              .replace(/\.spamtag\s*/i, '')
              .replace(/\.spammention\s*/i, '')
              .replace(/@\S+/g, '')
              .trim()
  
          if (bodyTanpaMention.includes('|')) {
              const parts = bodyTanpaMention.split('|')
              const afterPipe = parts[1]?.trim()
  
              if (!afterPipe) {
                  // nahi maujood hai kuch bhi baad |
              } else {
                  // Check karein kya part pehla baad | hai number
                  const firstToken = afterPipe.split(' ')[0]
                  if (!isNaN(firstToken) && firstToken !== '') {
                      jumlah = parseInt(firstToken)
                      jumlah = jumlah < 1 ? 1 : (jumlah > 10 ? 10 : jumlah)
                      // Remaining baad number hai text
                      teks = afterPipe.slice(firstToken.length).trim()
                  } else {
                      return m.reply(
  `╭━━━🌸〔 Abdul MD 𝐀𝐈 〕━━━⬣
 ┃ ❌ Amount ghalat hai!
 ┃ 📌 Number likhein baad | (Max 10)
 ┃ ✨ Misaal: .spamtag @user | 5
  ╰━━━━━━━━━━━━━━━━━⬣`
                      )
                  }
              }
          } else {
              // Nahi maujood hai |, sab Remaining hai text
              teks = bodyTanpaMention.trim()
          }
  
          const delay = 1000
  
          await new Promise(resolve => setTimeout(resolve, 500))
  
          for (let i = 0; i < jumlah; i++) {
              const pesanText = teks
                  ? `💌 @${nomor} 💌\n\n${teks}`
                  : `💌 @${nomor} 💌`
  
              await sock.sendMessage(m.chat, {
                  text: pesanText,
                  mentions: [target]
              })
              if (i < jumlah - 1) await new Promise(resolve => setTimeout(resolve, delay))
          }
  
      } catch (err) {
          console.error('[SPAMTAG ERROR]', err)
          m.reply(
  `╭━━━🌸〔 Abdul MD 𝐀𝐈 〕━━━⬣
 ┃ ❌ Koi error aa gaya hai waqt processing command!
 ┃ ⚠️ ${err.message || 'Reason nahi known'}
  ╰━━━━━━━━━━━━━━━━━⬣`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
