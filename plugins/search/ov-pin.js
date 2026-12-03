// cr: Abdul MD
// talash/pin — ek file: metadata + code feature (gabungan se engine3/plugins/talash/pin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pin",
  "command": [
    "pinsearch",
    "pinterestsearch",
    "pins"
  ],
  "category": "search",
  "desc": "search karein Image di Pinterest (album)",
  "usage": ".pin <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  },
  "override": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/pin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { generateWAMessage, generateWAMessageFromContent, jidNormalizedUser } = require("../../lib/baileys-compat.mjs");
  const axios = __hmDef(require("axios"));
  const crypto = __hmDef(require("crypto"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const { AIRich } = require("../../lib/MessageBuilder.js");
  
  const pluginConfig = {
    name: "pin",
    alias: ["pinsearch", "pinterestsearch", "pins"],
    category: "search",
    description: "Talash karein tasveer di Pinterest (album)",
    usage: ".pin <query>",
    example: ".pin Zhao Lusi",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const query = m.text?.trim();
    if (!query) {
      return m.reply(
        `🔍 *ᴘɪɴᴛᴇʀᴇsᴛ sᴇᴀʀᴄʜ*\n\n` +
        `> Misaal:\n` +
        `\`${m.prefix}pin Zhao Lusi\``,
      );
    }
    m.react("🕕");
  
    try {
      const data = await f(
        `https://api.cuki.biz.id/api/search/pinterest?apikey=${(global.apiKeys && global.apiKeys.cuki) || ''}&query=${encodeURIComponent(query)}&type=image`
      );
  
      const results = data?.data?.results?.filter(item => item.image_url)?.slice(0, 10);
      if (!results || results.length === 0) {
        m.react("❌");
        return m.reply(`❌ Nahi mila nateeja ke liye: ${query}`);
      }
  
      const mediaList = [];
  
      for (const item of results) {
        const imageUrl = item.image_url;
        if (!imageUrl) continue;
  
        try {
          const imgRes = await axios.get(imageUrl, {
            responseType: "arraybuffer",
            timeout: 15000,
          });
          const imgBuffer = Buffer.from(imgRes.data);
  
          if (imgBuffer.length > 1000) {
            mediaList.push({ image: imgBuffer });
          }
        } catch (e) {
          continue;
        }
      }
  
      if (mediaList.length === 0) {
        m.react("❌");
        return m.reply("❌ Nakaam loading tasveer");
      }
  
      try {
        const opener = generateWAMessageFromContent(
          m.chat,
          {
            messageContextInfo: { messageSecret: crypto.randomBytes(32) },
            albumMessage: {
              expectedImageCount: mediaList.length,
              expectedVideoCount: 0,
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
  
        for (const content of mediaList) {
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
  
          await sock.relayMessage(msg.key.remoteJid, msg.message, {
            messageId: msg.key.id,
          });
        }
  
        m.react("✅");
      } catch (albumErr) {
        console.log("[Pins] Album nakaam, bhejein ek-ek:", albumErr.message);
  
        const saluranId = (global.config || {}).saluran?.id || global.channel || "";
        const saluranName =
          (global.config || {}).saluran?.name || global.channeln || "Abdul MD";
  
        for (const content of mediaList) {
          await sock.sendMessage(
            m.chat,
            {
              image: content.image,
              contextInfo: {
                forwardingScore: 9999,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                  newsletterJid: saluranId,
                  newsletterName: saluranName,
                  serverMessageId: 127,
                },
              },
            },
            { quoted: m },
          );
        }
      }
      m.react("✅");
    } catch (err) {
      console.error("[Pins] Error:", err.message);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
