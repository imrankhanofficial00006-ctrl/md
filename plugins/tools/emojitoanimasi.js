// cr: Abdul MD
// tools/emojitoanimasi — ek file: metadata + code feature (gabungan se engine3/plugins/tools/emojitoanimasi.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "emojitoanimasi",
  "command": [
    "emojitoanimasi",
    "emoji2sticker",
    "emojisticker",
    "e2s"
  ],
  "category": "tools",
  "desc": "Convert emoji ke sticker Animation",
  "usage": ".emojitoanimasi <emoji>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/emojitoanimasi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/emojitoanimasi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
    name: "emojitoanimasi",
    alias: ["emoji2sticker", "emojisticker", "e2s"],
    category: "tools",
    description: "Convert emoji ke sticker Animation",
    usage: ".emojitoanimasi <emoji>",
    example: ".emojitoanimasi 😳",
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const emoji = m.text?.trim();
  
    if (!emoji) {
      return m.reply(
        `🎭 *ᴇᴍᴏᴊɪ ᴛᴏ ᴀɴɪᴍᴀsɪ*\n\n` +
          `> Convert emoji ke sticker Animation\n\n` +
          `*Contoh:*\n` +
          `> \`${m.prefix}emojitoanimasi 😳\``,
      );
    }
  
    m.react("🎭");
  
    try {
      const apiUrl = `https://api.neoxr.eu/api/emojito?q=${encodeURIComponent(emoji)}&apikey=${NEOXR_APIKEY}`;
      const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
      if (!data?.status || !data?.data?.url) {
        m.react("❌");
        return m.reply("❌ *ɢᴀɢᴀʟ*\n\n> Emoji nahi mila ya API error");
      }
  
      const webpUrl = data.data.url;
  
      const webpRes = await axios.get(webpUrl, {
        responseType: "arraybuffer",
        timeout: 15000,
      });
      const webpBuffer = Buffer.from(webpRes.data);
  
      await sock.sendMessage(
        m.chat,
        {
          sticker: webpBuffer,
          contextInfo: saluranCtx(),
        },
        { quoted: m },
      );
  
      m.react("✅");
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
