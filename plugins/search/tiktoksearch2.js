// cr: Abdul MD
// talash/tiktoksearch2 — ek file: metadata + code feature (gabungan se engine8/plugins/talash/tiktoksearch2.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "tiktoksearch2",
  "command": [
    "tiktoksearch2",
    "ttsearch2",
    "carittv2",
    "searchtiktok2"
  ],
  "category": "search",
  "desc": "search karein video TikTok phir bhejein 5 video hasilnya ke taur par album",
  "usage": ".tiktoksearch2 <kata kunci>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/tiktoksearch2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tiktoksearch2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const { generateWAMessage, generateWAMessageFromContent, jidNormalizedUser } = require("@whiskeysockets/baileys");
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const config = {
    name: "tiktoksearch2",
    alias: ["ttsearch2", "carittv2", "searchtiktok2"],
    category: "search",
    description: "Talash karein video TikTok phir bhejein 5 video hasilnya ke taur par album",
    usage: ".tiktoksearch2 <kata key>",
    example: ".tiktoksearch2 anime",
    cooldown: 15,
    energi: 2,
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    isEnabled: true,
  };
  
  const API = "https://api-cloud.my.id/search/tiktok";
  const LIMIT = 5;
  
  function cut(text, max) {
    const t = String(text || "").replace(/\s+/g, " ").trim();
    if (!t) return "-";
    return t.length > max ? t.slice(0, max - 3).trimEnd() + "..." : t;
  }
  
  async function fetchTiktokSearch(query) {
    const { data } = await axios.get(API, {
      params: { query },
      timeout: 20000,
    });
    const videos = (Array.isArray(data?.result) ? data.result : [])
      .filter((v) => v?.no_watermark)
      .slice(0, LIMIT);
  
    if (!data?.status || !videos.length)
      throw new Error(data?.message || "Maujood nahi hai Result found.");
    return videos;
  }
  
  // Album WhatsApp sirf show kar raha hai caption item pehla,
  // toh caption wo istemal hota hai ke taur par summary sab video.
  function buildAlbumCaption(query, videos) {
    const build = (titleMax) => {
      let text = `🔍 *TikTok Talash:* ${cut(query, 40)}\n📦 ${videos.length} video\n`;
  
      videos.forEach((v, i) => {
        const link =
          v.author && v.id
            ? `https://www.tiktok.com/@${v.author}/video/${v.id}`
            : "";
  
        text +=
          `\n*${i + 1}. @${v.author || "-"}*\n` +
          (titleMax ? `📝 ${cut(v.title, titleMax)}\n` : "") +
          `👁️ ${v.play_count ?? "0"}  ❤️ ${v.like_count ?? "0"}  ⏱️ ${v.duration || "-"}\n` +
          (link ? `🔗 ${link}\n` : "");
      });
  
      return text.trim();
    };
  
    // Caption media dibatasi ~1024 Character, perkecil unwan agar zaroorat hai
    for (const max of [45, 25, 0]) {
      const text = build(max);
      if (text.length <= 1000) return text;
    }
    return build(0).slice(0, 1000);
  }
  
  async function handler(m, { sock }) {
    const query = (m.text || m.fullArgs || "").trim();
  
    if (!query) {
      return m.reply(
        `╭─ 🔍 *TIKTOK Talash*\n` +
        `│· Usage  : \`${m.prefix}tiktoksearch2 <kata key>\`\n` +
        `│· Example : \`${m.prefix}tiktoksearch2 anime\`\n` +
        `╰───────────────────────────`,
      );
    }
  
    await m.react("⏳");
  
    try {
      const videos = await fetchTiktokSearch(query);
  
      // Caption sirf mein video pehla (wo jo show neeche album)
      const mediaList = videos.map((v, i) => ({
        video: { url: v.no_watermark },
        mimetype: "video/mp4",
        ...(i === 0 ? { caption: buildAlbumCaption(query, videos) } : {}),
      }));
  
      await m.react("📤");
  
      try {
        // Paigham pembuka album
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
  
        // Har video diasosiasikan ke paigham album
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
      } catch (albumErr) {
        console.error("[tiktoksearch2] Album nakaam, bhejein satuan:", albumErr.message);
        for (const content of mediaList) {
          try {
            await sock.sendMessage(m.chat, content, { quoted: m });
          } catch (e) {
            console.error("[tiktoksearch2] bhejein satuan nakaam:", e.message);
          }
        }
      }
  
      await m.react("✅");
    } catch (e) {
      console.error("[tiktoksearch2]", e.message);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
