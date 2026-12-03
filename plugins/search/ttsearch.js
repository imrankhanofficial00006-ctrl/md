// cr: Abdul MD
// talash/ttsearch — ek file: metadata + code feature (gabungan se engine3/plugins/talash/ttsearch.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ttsearch",
  "command": [
    "searchtiktok"
  ],
  "category": "search",
  "desc": "search karein video TikTok",
  "usage": ".ttsearch <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/ttsearch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ttsearch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const { generateWAMessage, generateWAMessageFromContent, jidNormalizedUser } = require("../../lib/ext/src/lib/baileys.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { tiktokSearchVideo } = require("../../lib/ext/src/scraper/tiktoksearch.js");
  const pluginConfig = {
    name: "ttsearch",
    alias: ["tiktoksearch", "tts", "searchtiktok"],
    category: "search",
    description: "Talash karein video TikTok",
    usage: ".ttsearch <query>",
    example: ".ttsearch jj epep",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const query = m.args.join(" ")?.trim();
  
    if (!query) {
      return m.reply(
        `╭┈┈⬡「 🎵 *ᴛɪᴋᴛᴏᴋ sᴇᴀʀᴄʜ* 」
  ┃
  ㊗ ᴜsᴀɢᴇ: \`${m.prefix}ttsearch <query>\`
  ┃
  ╰┈┈⬡
  
  > \`Misaal: ${m.prefix}ttsearch anime\``,
      );
    }
  
    m.react("🔍");
  
    try {
      const videos = await tiktokSearchVideo(query);
  
      if (!videos || videos.length === 0) {
        m.react("❌");
        return m.reply(`❌ Nahi mila video ke liye: ${query}`);
      }
  
      const maxShow = Math.min(videos.length, 5);
      const mediaList = videos.slice(0, maxShow).map((video) => ({
        video: { url: video.link },
        mimetype: "video/mp4",
        caption: `🎵 *TIKTOK Talash*
  
  📌 ${video.title || "-"}
  👤 ${video.author?.nickname || "-"}
  👀 ${video.stats?.plays || 0} views
  ❤️ ${video.stats?.likes || 0} likes`,
        contextInfo: {
          forwardingScore: 99,
          isForwarded: true,
        },
      }));
  
      try {
        const opener = generateWAMessageFromContent(
          m.chat,
          {
            messageContextInfo: { messageSecret: crypto.randomBytes(32) },
            albumMessage: {
              expectedImageCount: 0,
              expectedVideoCount: mediaList.length,
            },
          },
          {
            userJid: jidNormalizedUser(sock.user.id),
            quoted: m,
            upload: sock.waUploadToServer,
          },
        );
  
        await sock.relayMessage(opener.key.remoteJid, opener.message, {
          messageId: opener.key.id,
        });
  
        const generatedMessages = await Promise.all(
          mediaList.map(async (content) => {
            const msg = await generateWAMessage(opener.key.remoteJid, content, {
              upload: sock.waUploadToServer,
            });
  
            msg.message.messageContextInfo = {
              messageSecret: crypto.randomBytes(32),
              messageAssociation: {
                associationType: 1,
                parentMessageKey: opener.key,
              },
            };
  
            return msg;
          }),
        );
  
        for (const msg of generatedMessages) {
          await sock.relayMessage(msg.key.remoteJid, msg.message, {
            messageId: msg.key.id,
          });
        }
      } catch (albumError) {
        for (const content of mediaList) {
          await sock.sendMessage(m.chat, content, { quoted: m });
        }
      }
  
      m.react("✅");
    } catch (error) {
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "tiktokSearchVideo", { enumerable: true, get: () => tiktokSearchVideo });
  return __hmExports
})
