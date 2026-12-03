// cr: Abdul MD
// owner/buatsaluran — ek file: metadata + code feature (gabungan se engine1/plugins/owner/buatsaluran.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "buatsaluran",
  "command": [
    "buatsaluran",
    "createsaluran",
    "createnewsletter"
  ],
  "category": "owner",
  "desc": "banayein Channel/newsletter naya",
  "usage": ".buatsaluran <nama>|<deskripsi>",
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
module.exports = __hm.plugin("owner/buatsaluran", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/buatsaluran.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const fs = require('fs')
  const path = require('path')
  const sharp = require('sharp')
  const config = require("../../lib/ext/config.js")
  const { generateWAMessageFromContent, proto, prepareWAMessageMedia } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'buatsaluran',
      alias: ['createsaluran', 'createnewsletter'],
      category: 'owner',
      description: 'Banayein Channel/newsletter naya',
      usage: '.buatsaluran <naam>|<tafseel>',
      example: '.buatsaluran Bot Info|Update Latest bot hum',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // ── Load tasveer se URL (config.assets) ──
  let cachedThumb = null
  let cachedImage = null
  hsAsset.tryBuffer('images/vx2').then(b => { if (b) cachedThumb = b }).catch(() => {})
  hsAsset.tryBuffer('images/vx').then(b => { if (b) cachedImage = b }).catch(() => {})
  
  function getVerifiedQuoted() {
      return {
          key: { participant: '0@s.whatsapp.net', remoteJid: 'status@broadcast' },
          message: {
              contactMessage: {
                  displayName: `🪸 ${config.bot?.name}`,
                  vcard: `BEGIN:VCARD\nVERSION:3.0\nN:XL;ttname,;;;\nFN:ttname\nitem1.TEL;waid=13135550002:+1 (313) 555-0002\nitem1.X-ABLabel:Mobile Phone\nEND:VCARD`,
                  sendEphemeral: true
              }
          }
      }
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim() || ''
      const pipeIdx = text.indexOf('|')
  
      let name, description
      if (pipeIdx === -1) {
          name = text
          description = ''
      } else {
          name = text.substring(0, pipeIdx).trim()
          description = text.substring(pipeIdx + 1).trim()
      }
  
      if (!name || name.length < 2) {
          return m.reply(
              `📢 *Abdul MD ᴀɪ ʙᴜᴀᴛ sᴀʟᴜʀᴀɴ*\n\n` +
              `"Chahte hain banayein Channel naya? Dein namanya pehle ~" 🌟\n\n` +
              `> \`${m.prefix}buatsaluran Naam Channel\`\n` +
              `> \`${m.prefix}buatsaluran Naam|Tafseel\`\n\n` +
              `📝 Misaal:\n` +
              `> \`${m.prefix}buatsaluran Bot Info\`\n` +
              `> \`${m.prefix}buatsaluran Bot Info|Update Latest bot hum\``
          )
      }
  
      m.react('⭐')
  
      try {
          const result = await sock.newsletterCreate(name, description || '', 'ALL')
          const saluranId   = result?.id || result?.thread_metadata?.id || 'unknown'
          const saluranName = result?.name || name
          const saluranLink = result?.invite ? `https://whatsapp.com/channel/${result.invite}` : null
  
          const cfgSaluranId   = config.saluran?.id   || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
          const cfgSaluranName = config.saluran?.name || config.bot?.name || 'Abdul MD'
          const cfgSaluranLink = config.saluran?.link || cfgSaluranId
  
          // ── Prepare header media (upload ke WA server) ──
          let headerMedia = null
          const imageBuffer = cachedImage || cachedThumb
          if (imageBuffer) {
              try {
                  const resized = await sharp(imageBuffer)
                      .resize(300, 300, { fit: 'cover' })
                      .jpeg({ quality: 80 })
                      .toBuffer()
                  headerMedia = await prepareWAMessageMedia(
                      { image: resized },
                      { upload: sock.waUploadToServer }
                  )
              } catch (e) {
                  console.error('[buatsaluran] Media prep error:', e.message)
              }
          }
  
          // ── Caption ──
          const caption =
              `📢 *sᴀʟᴜʀᴀɴ ᴅɪʙᴜᴀᴛ*\n\n` +
              `"Yeay! Salurannya ho chuka toh~ 💖"\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📝 ɴᴀᴍᴀ: \`${saluranName}\`\n` +
              (description ? `┃ 💬 ᴅᴇsᴋ: \`${description}\`\n` : '') +
              `┃ 🆔 ɪᴅ: \`${saluranId}\`\n` +
              `┃ 👥 sᴜʙsᴄʀɪʙᴇʀ: \`${result?.subscribers || 0}\`\n` +
              `╰┈┈⬡`
  
          // ── Buttons ──
          const buttons = [
              {
                  name: 'cta_copy',
                  buttonParamsJson: JSON.stringify({
                      display_text: '📋 Copy karein ID Channel',
                      copy_code: saluranId
                  })
              },
              ...(saluranLink ? [{
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({
                      display_text: '📢 Open karein Channel',
                      url: saluranLink,
                      merchant_url: saluranLink
                  })
              }] : [])
          ]
  
          // ── interactiveMessage gaya v9 ──
          const msg = generateWAMessageFromContent(m.chat, {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2
                      },
                      interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                          header: proto.Message.InteractiveMessage.Header.fromObject({
                              hasMediaAttachment: !!headerMedia,
                              ...(headerMedia || {})
                          }),
                          body: proto.Message.InteractiveMessage.Body.fromObject({
                              text: caption
                          }),
                          footer: proto.Message.InteractiveMessage.Footer.fromObject({
                              text: `© ${config.bot?.name || 'Abdul MD'}`
                          }),
                          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                              messageParamsJson: JSON.stringify({
                                  limited_time_offer: {
                                      text: saluranName,
                                      url: cfgSaluranLink,
                                      copy_code: saluranId,
                                      expiration_time: Date.now() * 999
                                  },
                                  bottom_sheet: {
                                      in_thread_buttons_energi: 2,
                                      divider_indices: [1, 2, 999],
                                      list_title: config.bot?.name || 'Abdul MD',
                                      button_title: '📢 Detail Channel'
                                  }
                              }),
                              buttons: buttons
                          }),
                          contextInfo: {
                              mentionedJid: [m.sender],
                              forwardingScore: 9999,
                              isForwarded: true,
                              forwardedNewsletterMessageInfo: {
                                  newsletterJid: cfgSaluranId,
                                  newsletterName: cfgSaluranName,
                                  serverMessageId: 127
                              }
                          }
                      })
                  }
              }
          }, { userJid: m.sender, quoted: getVerifiedQuoted() })
  
          await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
          await m.react('✅')
  
      } catch (err) {
          m.react('💔')
          m.reply(
              `💔 *ᴇʀʀᴏʀ ᴘᴀɴɢɢᴜɴɢ*\n\n` +
              `"Kyaa~ nakaam banayein salurannya~" 🎤\n\n` +
              `> Issue: ${err.message}`
          )
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
