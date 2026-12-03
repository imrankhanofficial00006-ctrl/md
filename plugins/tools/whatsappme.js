// cr: Abdul MD
// tools/whatsappme — ek file: metadata + code feature (gabungan se engine1/plugins/tools/whatsappme.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "whatsappme",
  "command": [
    "whatsappme",
    "wame",
    "pesanme",
    "messageme",
    "chatme",
    "wme"
  ],
  "category": "tools",
  "desc": "banayein link WhatsApp wa.me ke sath Number aur Message automatic",
  "usage": ".wame <nomor/tag> <pesan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/whatsappme", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/whatsappme.js'
  const module = { exports: {} }; const exports = module.exports;
  const config = require("../../lib/ext/config.js")
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'whatsappme',
      alias: ['wame', 'pesanme', 'messageme', 'chatme', 'wme'],
      category: 'tools',
      description: 'Banayein link WhatsApp wa.me ke sath number aur paigham automatic',
      usage: '.wame <number/tag> <paigham>',
      example: '.wame 621234567890 Abdul MD',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          const args = m.body.trim().split(' ').slice(1)
  
          // Mandatory maujood hai paigham
          if (args.length === 0) {
              return await m.reply(
                  `✨ *Abdul MD — WhatsApp Link Generator* ✨\n\n` +
                  `Eeh~ Mat bhool gaya pesannya ! ><\n` +
                  `Period chahte hain bhejein link khali? Ai nahi chahte hain~ 🌟\n\n` +
                  `*Format:*\n` +
                  `› \`${m.prefix}wame 621234567890 paigham\`\n` +
                  `› \`${m.prefix}wame paigham\` _(number aap khud)_\n` +
                  `› \`${m.prefix}wame @tag paigham\`\n\n` +
                  `*Contoh:*\n` +
                  `› \`${m.prefix}wame 621234567890 Abdul MD\`\n` +
                  `› \`${m.prefix}wame Chalein join karein!\`\n` +
                  `› \`${m.prefix}wame @tag Salam bhai~\``
              )
          }
  
          const senderNumber = m.sender.replace(/@s\.whatsapp\.net$/, '')
  
          let targetNumber = null
          let messageText = ''
  
          // Case 1: Maujood hai @mention → lein number se mention
          if (m.mentionedJid && m.mentionedJid.length > 0) {
              targetNumber = m.mentionedJid[0].replace(/@s\.whatsapp\.net$/, '')
              const filtered = args.filter(a => !a.startsWith('@'))
              messageText = filtered.join(' ').trim()
          }
          // Case 2: Arg pehla hai number (sirf number, sakta hai diawali +)
          else if (args.length > 0 && /^\+?\d{7,15}$/.test(args[0])) {
              targetNumber = args[0].replace(/^\+/, '')
              messageText = args.slice(1).join(' ').trim()
          }
          // Case 3: Nahi maujood hai number → istemal karein number sender khud
          else {
              targetNumber = senderNumber
              messageText = args.join(' ').trim()
          }
  
          // Normalize number: strip +, 0 → 62
          targetNumber = targetNumber.replace(/^\+/, '')
          if (targetNumber.startsWith('0')) {
              targetNumber = '62' + targetNumber.slice(1)
          }
  
          // Validasi number
          if (!/^\d{7,15}$/.test(targetNumber)) {
              return await m.reply(
                  `✨ *Abdul MD — WhatsApp Link Generator* ✨\n\n` +
                  `Aah~ Nomornya nahi valid ! ><\n` +
                  `Ai nahi sakta hai buatin link agar nomornya ghalat~ 🌟\n\n` +
                  `*Format:*\n` +
                  `› \`${m.prefix}wame 621234567890 paigham\`\n` +
                  `› \`${m.prefix}wame paigham\` _(number aap khud)_\n` +
                  `› \`${m.prefix}wame @tag paigham\``
              )
          }
  
          // Validasi paigham mandatory maujood hai isinya
          if (!messageText) {
              return await m.reply(
                  `✨ *Abdul MD — WhatsApp Link Generator* ✨\n\n` +
                  `Eeh~ Pesannya kahan? Mat dikosongkan ~ ><\n\n` +
                  `*Contoh:*\n` +
                  `› \`${m.prefix}wame ${targetNumber} Abdul MD\``
              )
          }
  
          // Build wa.me link
          const encodedText = '?text=' + encodeURIComponent(messageText)
          const waLink = `https://wa.me/${targetNumber}${encodedText}`
  
          const displayNumber = `+${targetNumber}`
  
          const saluranId = config.saluran?.id || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
          const saluranName = config.saluran?.name || config.bot?.name || 'Abdul MD'
  
          const infoText =
              `✨ *Abdul MD — WhatsApp Link* ✨\n\n` +
              `Tadaa~! Ai ho chuka buatkan link-nya untukmu! 💫\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📱 ɴᴏᴍᴏʀ: \`${displayNumber}\`\n` +
              `┃ 💬 ᴘᴇsᴀɴ: \`${messageText}\`\n` +
              `┃ 🔗 ʟɪɴᴋ: ${waLink}\n` +
              `╰┈┈⬡\n\n` +
              `_Klik linknya aur seedha chat ~ Ai hamesha support aap! 🌟_`
  
          const buttons = [
              {
                  name: 'cta_copy',
                  buttonParamsJson: JSON.stringify({
                      display_text: '📋 Copy karein Link',
                      copy_code: waLink
                  })
              },
              {
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({
                      display_text: '💬 Open karein Chat',
                      url: waLink
                  })
              }
          ]
  
          const msg = generateWAMessageFromContent(m.chat, {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2
                      },
                      interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                          body: proto.Message.InteractiveMessage.Body.fromObject({
                              text: infoText
                          }),
                          footer: proto.Message.InteractiveMessage.Footer.fromObject({
                              text: `© ${config.bot?.name || 'Abdul MD'}`
                          }),
                          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                              buttons: buttons
                          }),
                          contextInfo: {
                              mentionedJid: [m.sender],
                              forwardingScore: 9999,
                              isForwarded: true,
                              forwardedNewsletterMessageInfo: {
                                  newsletterJid: saluranId,
                                  newsletterName: saluranName,
                                  serverMessageId: 127
                              }
                          }
                      })
                  }
              }
          }, { userJid: m.sender, quoted: m })
  
          await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
          m.react('✅')
  
      } catch (error) {
          console.error('WhatsAppMe Plugin Error:', error)
          m.react('❌')
          await m.reply(
              `✨ *Abdul MD* ✨\n\n` +
              `Eh?! Maujood hai jo ghalat... Ai Maaf kijiye ya~ 🙏\n\n` +
              `❌ *Error:*\n> ${error.message}`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
