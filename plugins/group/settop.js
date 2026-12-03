// cr: Abdul MD
// group/settop — ek file: metadata + code feature (gabungan se engine1/plugins/group/settop.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "settop",
  "command": [
    "settop",
    "topvariant",
    "topstyle"
  ],
  "category": "group",
  "desc": "Setting variant Display top 5",
  "usage": ".settop <classic|table>",
  "owner": true,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/settop", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/settop.js'
  const module = { exports: {} }; const exports = module.exports;
  const config = require("../../lib/ext/config.js");
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js");
  const { getDatabase } = require("../../lib/ext/src/lib/database.js");
  
  const pluginConfig = {
      name: 'settop',
      alias: ['topvariant', 'topstyle'],
      category: 'group',
      description: 'Setting variant Display top 5',
      usage: '.settop <classic|table>',
      example: '.settop table',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const TOP_VARIANTS = {
      classic: { id: 'classic', name: 'Classic', desc: 'Text normal + mention member' },
      table:   { id: 'table',   name: 'Table',   desc: 'sendTablehsn + naam member' }
  };
  
  async function handler(m, { sock }) {
      const db = getDatabase();
      const args = m.args || [];
      const variant = args[0]?.toLowerCase();
  
      if (variant) {
          const selected = TOP_VARIANTS[variant];
          if (!selected) {
              await m.reply(
                  `✦ *Kon-Ai~* ✦\n\n` +
                  `Eeh~ \`${variant}\` nahi hai variant jo Ai know ~ 🌸\n` +
                  `Istemal karein: \`classic\` ya \`table\` ya Kak~`
              );
              return;
          }
  
          db.setGroup(m.chat, { topVariant: selected.id });
          db.save();
  
          await m.reply(
              `✦ *ᴛᴏᴘ ᴅɪᴘᴇʀʙᴀʀᴜɪ~* ✦\n\n` +
              `Yay~ Ai ho chuka badlein Display top-! ⭐\n\n` +
              `> 🎨 *${selected.name}*\n` +
              `> _${selected.desc}_\n\n` +
              `_Semoga tampilannya makin khoobsurat ya Bhai~ 💕_`
          );
          return;
      }
  
      const groupData = db.getGroup(m.chat);
      const current = groupData?.topVariant || 'classic';
  
      const rows = Object.entries(TOP_VARIANTS).map(([key, val]) => ({
          title: `${key.toUpperCase()}${val.id === current ? ' ✓' : ''} — ${val.name}`,
          description: val.desc,
          id: `${m.prefix}settop ${key}`
      }));
  
      const bodyText =
          `✦ *sᴇᴛ ᴛᴏᴘ ᴠᴀʀɪᴀɴᴛ* ✦\n\n` +
          `Kon-Ai~ Kak *${m.pushName}*! 🌟\n` +
          `Yahan Ai sakta hai set karein Display top 5-~\n\n` +
          `> Variant on: *${current.toUpperCase()}*\n` +
          `> _${TOP_VARIANTS[current]?.desc || '-'}_\n\n` +
          `> Chunein variant se list neeche ya~ 💕`;
  
      try {
          const interactiveButtons = [
              {
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                      title: '🎨 ᴘɪʟɪʜ ᴠᴀʀɪᴀɴᴛ',
                      sections: [{
                          title: 'ᴅᴀꜰᴛᴀʀ ᴠᴀʀɪᴀɴᴛ ᴛᴏᴘ',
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
                              title: '🎨 Top Variant',
                              subtitle: `${Object.keys(TOP_VARIANTS).length} variant Available`,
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
                                  newsletterJid: config.saluran?.id || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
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
          let txt = `✦ *sᴇᴛ ᴛᴏᴘ ᴠᴀʀɪᴀɴᴛ* ✦\n\n`;
          txt += `Kon-Ai~! 🌟 Variant on: *${current.toUpperCase()}*\n\n`;
          for (const [key, val] of Object.entries(TOP_VARIANTS)) {
              const mark = val.id === current ? ' ✓' : '';
              txt += `> *${key.toUpperCase()}*${mark} — _${val.desc}_\n`;
          }
          txt += `\n_Gunakan: \`.settop classic\` ya \`.settop table\`_`;
          await m.reply(txt);
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  };
  return module.exports
})
