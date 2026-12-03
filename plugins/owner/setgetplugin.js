// cr: Abdul MD
// owner/setgetplugin — ek file: metadata + code feature (gabungan se engine1/plugins/owner/setgetplugin.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "setgetplugin",
  "command": [
    "setgetplugin",
    "sgp",
    "getpluginvariant",
    "setgp"
  ],
  "category": "owner",
  "desc": "Setting variant Display getplugin",
  "usage": ".setgetplugin <v1-v3>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setgetplugin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setgetplugin.js'
  const module = { exports: {} }; const exports = module.exports;
  // plugins/owner/setgetplugin.js
  const config = require("../../lib/ext/config.js")
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'setgetplugin',
      alias: ['sgp', 'getpluginvariant', 'setgp'],
      category: 'owner',
      description: 'Setting variant Display getplugin',
      usage: '.setgetplugin <v1-v3>',
      example: '.setgetplugin v2',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const VARIANTS = {
      v1: { id: 1, name: 'Simple Text',  desc: 'Text normal + code seedha chat mein (code block)' },
      v2: { id: 2, name: 'Button Copy',  desc: 'Interactive paigham + Button Copy karein Code (default)' },
      v3: { id: 3, name: 'Rich Code',    desc: 'Native WhatsApp code block via sendCodehsn' }
  }
  
  async function handler(m, { sock, db }) {
      const variant = m.args?.[0]?.toLowerCase()
  
      if (variant) {
          const selected = VARIANTS[variant]
          if (!selected) {
              return m.reply(`❌ Variant ghalat hai!\n\nUse karein: v1, v2, ya v3`)
          }
  
          db.setting('getPluginVariant', selected.id)
          await db.save()
  
          return m.reply(
              `✅ GetPlugin variant tabdeel kiya gaya ke *V${selected.id}*\n\n` +
              `> *${selected.name}*\n` +
              `> _${selected.desc}_`
          )
      }
  
      const current = db?.setting('getPluginVariant') || config.ui?.getPluginVariant || 2
  
      const rows = Object.entries(VARIANTS).map(([key, val]) => ({
          title: `${key.toUpperCase()}${val.id === current ? ' ✓' : ''} — ${val.name}`,
          description: val.desc,
          id: `${m.prefix}setgetplugin ${key}`
      }))
  
      const bodyText =
          `📦 *sᴇᴛ ɢᴇᴛᴘʟᴜɢɪɴ ᴠᴀʀɪᴀɴᴛ*\n\n` +
          `> Variant on: *V${current}*\n` +
          `> _${VARIANTS[`v${current}`]?.name || 'Namaloom'}_\n\n` +
          `> Chunein variant se list neeche`
  
      try {
          const msg = generateWAMessageFromContent(m.chat, {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2
                      },
                      interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                          body: proto.Message.InteractiveMessage.Body.fromObject({ text: bodyText }),
                          footer: proto.Message.InteractiveMessage.Footer.fromObject({
                              text: config.bot?.name || 'Abdul MD'
                          }),
                          header: proto.Message.InteractiveMessage.Header.fromObject({
                              title: '📦 GetPlugin Variant',
                              subtitle: '3 variant Available',
                              hasMediaAttachment: false
                          }),
                          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                              buttons: [{
                                  name: 'single_select',
                                  buttonParamsJson: JSON.stringify({
                                      title: '📦 ᴘɪʟɪʜ ᴠᴀʀɪᴀɴᴛ',
                                      sections: [{
                                          title: 'ᴅᴀꜰᴛᴀʀ ᴠᴀʀɪᴀɴᴛ',
                                          rows
                                      }]
                                  })
                              }]
                          }),
                          contextInfo: {
                              mentionedJid: [m.sender],
                              forwardingScore: 9999,
                              isForwarded: true,
                              forwardedNewsletterMessageInfo: {
                                  newsletterJid: config.saluran?.id || '120363424132521336@newsletter',
                                  newsletterName: config.saluran?.name || config.bot?.name || 'Abdul MD',
                                  serverMessageId: 127
                              }
                          }
                      })
                  }
              }
          }, { userJid: m.sender, quoted: m })
  
          await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
  
      } catch {
          let txt = `📦 *sᴇᴛ ɢᴇᴛᴘʟᴜɢɪɴ ᴠᴀʀɪᴀɴᴛ*\n\n`
          txt += `> Variant waqt ye: *V${current}*\n\n`
          for (const [key, val] of Object.entries(VARIANTS)) {
              const mark = val.id === current ? ' ✓' : ''
              txt += `> *${key.toUpperCase()}*${mark} — _${val.desc}_\n`
          }
          txt += `\n_Gunakan: \`.setgetplugin v1\` wagera._`
          await m.reply(txt)
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
