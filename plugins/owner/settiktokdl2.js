// cr: Abdul MD
// owner/settiktokdl2 — ek file: metadata + code feature (gabungan se engine1/plugins/owner/settiktokdl2.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "settiktokdl2",
  "command": [
    "settiktokdl2",
    "settt2",
    "tt2variant"
  ],
  "category": "owner",
  "desc": "Setting variant Display Result Download tiktok2",
  "usage": ".settiktokdl2 <v1-v2>",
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
module.exports = __hm.plugin("owner/settiktokdl2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/settiktokdl2.js'
  const module = { exports: {} }; const exports = module.exports;
  const config = require("../../lib/ext/config.js");
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js");
  
  const pluginConfig = {
      name: 'settiktokdl2',
      alias: ['settt2', 'tt2variant'],
      category: 'owner',
      description: 'Setting variant Display nateeja Download tiktok2',
      usage: '.settiktokdl2 <v1-v2>',
      example: '.settiktokdl2 v1',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const VARIANTS = {
      v1: { id: 1, name: 'Album',   desc: 'Bhejein ke taur par album paigham, gaya .pins',        emoji: '🖼️' },
      v2: { id: 2, name: 'AIRich',  desc: 'Bhejein ke sath Table info Complete (default)',       emoji: '🎀' }
  };
  
  async function handler(m, { sock, db }) {
      const args = m.args || [];
      const variant = args[0]?.toLowerCase();
  
      if (variant) {
          const selected = VARIANTS[variant];
          if (!selected) {
              await m.reply(
                  `✦ *Kon-Ai~* ✦\n\n` +
                  `Eeh~ \`${variant}\` nahi hai variant jo Ai know ~ 🌸\n` +
                  `Istemal karein: \`v1\` ya \`v2\` ya Kak~`
              );
              return;
          }
  
          db.setting('tt2Variant', variant);
  
          await m.reply(
              `✦ *ᴛᴛ2 ᴠᴀʀɪᴀɴᴛ ᴅɪᴘᴇʀʙᴀʀᴜɪ~* ✦\n\n` +
              `Yay~ Ai ho chuka badlein gaya bhejein tiktok2! ⭐\n\n` +
              `> ${selected.emoji} *${variant.toUpperCase()} — ${selected.name}*\n` +
              `> _${selected.desc}_\n\n` +
              `_Semoga makin Tasty istemal hota hai ya Bhai~ 💕_`
          );
          return;
      }
  
      const current = db.setting('tt2Variant') || 'v2';
      const currentInfo = VARIANTS[current] || VARIANTS.v2;
  
      const rows = Object.entries(VARIANTS).map(([key, val]) => ({
          title: `${val.emoji} ${key.toUpperCase()}${key === current ? ' ✓' : ''} — ${val.name}`,
          description: val.desc,
          id: `${m.prefix}settiktokdl2 ${key}`
      }));
  
      const bodyText =
          `✦ *sᴇᴛ ᴛᴛ2 ᴠᴀʀɪᴀɴᴛ* ✦\n\n` +
          `Kon-Ai~ Kak *${m.pushName}*! 🌟\n` +
          `Yahan Ai sakta hai set karein gaya bhejein nateeja download tiktok2~\n\n` +
          `> Variant on: *${current.toUpperCase()}*\n` +
          `> ${currentInfo.emoji} _${currentInfo.name}_\n\n` +
          `> Chunein variant se list neeche ya~ 💕`;
  
      try {
          const interactiveButtons = [
              {
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                      title: '💬 ᴘɪʟɪʜ ᴠᴀʀɪᴀɴᴛ',
                      sections: [{
                          title: 'ᴅᴀꜰᴛᴀʀ ᴠᴀʀɪᴀɴᴛ ᴛᴛ2',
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
                              title: '💬 TT2 Variant',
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
          let txt = `✦ *sᴇᴛ ᴛᴛ2 ᴠᴀʀɪᴀɴᴛ* ✦\n\n`;
          txt += `Kon-Ai~! 🌟 Variant on: *${current.toUpperCase()}*\n\n`;
          for (const [key, val] of Object.entries(VARIANTS)) {
              const mark = key === current ? ' ✓' : '';
              txt += `> ${val.emoji} *${key.toUpperCase()}*${mark} — _${val.desc}_\n`;
          }
          txt += `\n_Gunakan: \`.settiktokdl2 v1\` ya \`.settiktokdl2 v2\`_`;
          await m.reply(txt);
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  };
  return module.exports
})
