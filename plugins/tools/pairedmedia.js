// cr: Abdul MD
// tools/pairedmedia — ek file: metadata + code feature (gabungan se engine8/plugins/tools/pairedmedia.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "pairedmedia",
  "command": [
    "pairedmedia",
    "pmedia",
    "sendalbum"
  ],
  "category": "tools",
  "desc": "bhejein Image aur video jo ditautkan (Paired Media).",
  "usage": ".pairedmedia",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/pairedmedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pairedmedia.js'
  const __hmExports = {};
  const { prepareWAMessageMedia, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
      name: "pairedmedia",
      alias: ["pmedia", "sendalbum"],
      category: "tools",
      description: "Bhej raha tasveer aur video jo ditautkan (Paired Media).",
      usage: ".pairedmedia",
      example: ".pairedmedia",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };
  
  async function handler(m, { sock, prefix, command }) {
      const conn = sock || m.conn;
  
      try {
          await m.react('⏳');
  
          // 1. Mempersiapkan media tasveer
          const image = await prepareWAMessageMedia(
              {
                  image: {
                      url: 'https://cdn.ornzora.eu.cc/a6a1e8f4-b83d-4694-9bba-0f22a58bfd4f-FIORA.jpg'
                  }
              },
              {
                  upload: conn.waUploadToServer
              }
          );
  
          // 2. Mempersiapkan media video
          const video = await prepareWAMessageMedia(
              {
                  video: {
                      url: 'https://cdn.ornzora.eu.cc/ed7ebb66-9bf4-44b6-858a-b6b7405e53c5-FIORA.mp4'
                  }
              },
              {
                  upload: conn.waUploadToServer
              }
          );
  
          // 3. Bana raha paigham tasveer ke sath konteks paired media
          const msg = generateWAMessageFromContent(
              m.chat,
              {
                  imageMessage: {
                      ...image.imageMessage,
                      contextInfo: {
                          pairedMediaType: 5,
                          statusSourceType: 0
                      }
                  }
              },
              {}
          );
  
          // 4. Bhej raha paigham tasveer pehla
          await conn.relayMessage(m.chat, msg.message, {
              messageId: msg.key.id
          });
  
          // 5. Bhej raha paigham video jo diasosiasikan (parentMessageKey) ke sath tasveer pehle wala
          await conn.relayMessage(
              m.chat,
              {
                  videoMessage: {
                      ...video.videoMessage,
                      contextInfo: {
                          pairedMediaType: 6,
                          statusSourceType: 0
                      },
                  },
                  messageContextInfo: {
                      messageAssociation: {
                          associationType: 12,
                          parentMessageKey: msg.key
                      }
                  }
              },
              {}
          );
  
          await m.react('✅');
  
      } catch (error) {
          console.error("[PairedMedia Plugin Error]:", error);
          await m.react('❌');
          m.reply(`Sorry *${m.pushName}*, koi error aa gaya hai waqt bhej raha media: ${error.message || error}`);
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
