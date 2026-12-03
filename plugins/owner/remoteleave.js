// cr: Abdul MD
// owner/remoteleave — ek file: metadata + code feature (gabungan se engine7/plugins/owner/remoteleave.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "remoteleave",
  "command": [
    "remoteleave",
    "leavegroupbot"
  ],
  "category": "owner",
  "desc": "Select kar raha hai Group khaas ke liye bot tinggalkan se ek menu",
  "usage": ".remoteleave",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/remoteleave", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/remoteleave.js'
  const __hmExports = {};
  const { generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
    name: 'remoteleave',
    alias: ['leavegroupbot'],
    category: 'owner',
    description: 'Select kar raha hai group khaas ke liye bot tinggalkan se ek menu',
    usage: '.remoteleave',
    example: '.remoteleave',
    isOwner: true,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text, prefix }) {
    if (!m.isOwner && !m.isCreator) return m.reply('❌ Feature ye sirf ke liye owner.');
  
    try {
      const groups = Object.values(await sock.groupFetchAllParticipating());
      if (!groups.length) return m.reply('❌ Bot nahi Registered Group mein manapun.');
  
      const requested = (text || '').trim();
      if (requested) {
        const target = groups.find((g) => g.id === requested);
        if (!target) return m.reply('❌ ID group nahi mila par list group bot.');
  
        await m.reply(`🚪 Chhod diya *${target.subject || 'Group'}*...`);
        await sock.groupLeave(target.id);
        return;
      }
  
      const rows = groups.slice(0, 100).map((g) => ({
        title: (g.subject || 'Group').slice(0, 28),
        description: `${(g.participants || []).length} member • ${g.id}`,
        id: `${prefix || '.'}remoteleave ${g.id}`,
      }));
  
      const sections = [];
      for (let i = 0; i < rows.length; i += 10) {
        sections.push({ title: `Group ${i + 1}–${Math.min(i + 10, rows.length)}`, rows: rows.slice(i, i + 10) });
      }
  
      const msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
          message: {
            messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
            interactiveMessage: {
              body: {
                text:
                  `🚪 *ʀᴇᴍᴏᴛᴇ ʟᴇᴀᴠᴇ*\n\n` +
                  `Total group: *${groups.length}*\n` +
                  `Chunein group jo chahte hain left behind bot.\n\n` +
                  `⚠️ *Action nahi sakta hai cancelled.*`,
              },
              nativeFlowMessage: {
                buttons: [{
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                    title: 'Chunein Group',
                    sections,
                  }),
                }],
              },
            },
          },
        },
      }, { quoted: m }, {});
  
      await sock.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
    } catch (e) {
      return m.reply(`❌ *Remote leave nakaam:* ${String(e.message).slice(0, 180)}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
