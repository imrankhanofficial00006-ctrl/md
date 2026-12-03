// cr: Abdul MD
// owner/setcontext — ek file: metadata + code feature (gabungan se engine1/plugins/owner/setcontext.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "setcontext",
  "command": [
    "setcontext",
    "contextvariant",
    "contextstyle"
  ],
  "category": "owner",
  "desc": "Setting variant context Display Message game/rpg bot",
  "usage": ".setcontext <v1/v2/v3>",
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
module.exports = __hm.plugin("owner/setcontext", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setcontext.js'
  const module = { exports: {} }; const exports = module.exports;
  const config = require("../../lib/ext/config.js");
  const { getDatabase } = require("../../lib/ext/src/lib/database.js");
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js");
  
  const pluginConfig = {
      name: 'setcontext',
      alias: ['contextvariant', 'contextstyle'],
      category: 'owner',
      description: 'Setting variant context Display paigham game/rpg bot',
      usage: '.setcontext <v1/v2/v3>',
      example: '.setcontext v1',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const VARIANTS = {
      v1: { id: 1, name: 'Standard',         desc: 'externalAdReply + newsletter channel (vx-games.jpg)', emoji: '🖼️' },
      v2: { id: 2, name: 'Document Premium', desc: 'Document + jpegThumbnail 300x300 + contactMessage quoted (vx-games.jpg)', emoji: '📄' },
      v3: { id: 3, name: 'Link Preview',      desc: 'Preview link Channel + thumbnail chota (renderLargerThumbnail: false)',           emoji: '🔗' },
  };
  
  async function handler(m, { sock, db }) {
      const args = m.args || [];
      const variant = args[0]?.toLowerCase();
  
      if (variant) {
          const selected = VARIANTS[variant];
          if (!selected) {
              await m.reply(`❌ Variant ghalat hai!\n\nUse karein: v1, v2, ya v3`);
              return;
          }
  
          db.setting('contextVariant', selected.id);
  
          await m.reply(
              `✅ *ᴄᴏɴᴛᴇxᴛ ᴠᴀʀɪᴀɴᴛ ᴅɪᴜʙᴀʜ*\n\n` +
              `> ${selected.emoji} *V${selected.id} — ${selected.name}*\n` +
              `> _${selected.desc}_`
          );
          return;
      }
  
      const current = db.setting('contextVariant') || config.ui?.contextVariant || 1;
  
      const rows = Object.entries(VARIANTS).map(([key, val]) => ({
          title: `${val.emoji} ${key.toUpperCase()}${val.id === current ? ' ✓' : ''} — ${val.name}`,
          description: val.desc,
          id: `${m.prefix}setcontext ${key}`
      }));
  
      const bodyText =
          `🎨 *sᴇᴛ ᴄᴏɴᴛᴇxᴛ ᴠᴀʀɪᴀɴᴛ*\n\n` +
          `> Variant on: *V${current}*\n` +
          `> _${VARIANTS[`v${current}`]?.name || 'Namaloom'}_\n\n` +
          `> Chunein variant se list neeche`;
  
      try {
          const interactiveButtons = [
              {
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                      title: '🎨 ᴘɪʟɪʜ ᴠᴀʀɪᴀɴᴛ',
                      sections: [{
                          title: 'ᴅᴀꜰᴛᴀʀ ᴠᴀʀɪᴀɴᴛ ᴄᴏɴᴛᴇxᴛ',
                          rows
                      }]
                  })
              }
          ];
  
          const msg = generateWAMessageFromContent(m.chat, {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2
                      },
                      interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                          body: proto.Message.InteractiveMessage.Body.fromObject({
                              text: bodyText
                          }),
                          footer: proto.Message.InteractiveMessage.Footer.fromObject({
                              text: config.bot?.name || 'Abdul MD'
                          }),
                          header: proto.Message.InteractiveMessage.Header.fromObject({
                              title: '🎨 Context Variant',
                              subtitle: `${Object.keys(VARIANTS).length} variant Available`,
                              hasMediaAttachment: false
                          }),
                          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                              buttons: interactiveButtons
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
          }, { userJid: m.sender, quoted: m });
  
          await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
      } catch {
          let txt = `🎨 *sᴇᴛ ᴄᴏɴᴛᴇxᴛ ᴠᴀʀɪᴀɴᴛ*\n\n`;
          txt += `> Variant waqt ye: *V${current}*\n\n`;
          for (const [key, val] of Object.entries(VARIANTS)) {
              const mark = val.id === current ? ' ✓' : '';
              txt += `> ${val.emoji} *${key.toUpperCase()}*${mark} — _${val.desc}_\n`;
          }
          txt += `\n_Gunakan: \`${m.prefix}setcontext v1\` ya \`${m.prefix}setcontext v2\`_`;
          await m.reply(txt);
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  };
  return module.exports
})
