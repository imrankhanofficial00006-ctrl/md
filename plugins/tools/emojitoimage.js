// cr: Abdul MD
// tools/emojitoimage — ek file: metadata + code feature (gabungan se engine3/plugins/tools/emojitoimage.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "emojitoimage",
  "command": [
    "emojitoimage",
    "emoji2img",
    "emojiimg",
    "e2i"
  ],
  "category": "tools",
  "desc": "Convert emoji ke Image HD (style Apple)",
  "usage": ".emojitoimage <emoji> [style]",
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
module.exports = __hm.plugin("tools/emojitoimage", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/emojitoimage.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
    name: "emojitoimage",
    alias: ["emoji2img", "emojiimg", "e2i"],
    category: "tools",
    description: "Convert emoji ke tasveer HD (style Apple)",
    usage: ".emojitoimage <emoji> [style]",
    example: ".emojitoimage 😳 apple",
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  const STYLES = [
    "apple",
    "google",
    "microsoft",
    "samsung",
    "whatsapp",
    "twitter",
    "facebook",
  ];
  
  async function handler(m, { sock }) {
    const args = m.args || [];
    const emoji = args[0]?.trim();
    const style = args[1]?.toLowerCase() || "apple";
  
    if (!emoji) {
      return m.reply(
        `🖼️ *ᴇᴍᴏᴊɪ ᴛᴏ ɪᴍᴀɢᴇ*\n\n` +
          `> Convert emoji ke tasveer HD\n\n` +
          `*Format:*\n` +
          `> \`${m.prefix}emojitoimage <emoji> [style]\`\n\n` +
          `*Contoh:*\n` +
          `> \`${m.prefix}emojitoimage 😳 apple\`\n\n` +
          `*Style Available:*\n` +
          `> ${STYLES.join(", ")}`,
      );
    }
  
    const validStyle = STYLES.includes(style) ? style : "apple";
  
    m.react("🖼️");
  
    try {
      const apiUrl = `https://api.neoxr.eu/api/emoimg?q=${encodeURIComponent(emoji)}&style=${validStyle}&apikey=${NEOXR_APIKEY}`;
      const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
      if (!data?.status || !data?.data?.url) {
        m.react("❌");
        return m.reply("❌ *ɢᴀɢᴀʟ*\n\n> Emoji nahi mila ya API error");
      }
  
      const imgUrl = data.data.url;
  
      await sock.sendMedia(
        m.chat,
        imgUrl,
        `🖼️ *ᴇᴍᴏᴊɪ ᴛᴏ ɪᴍᴀɢᴇ*\n\n> Emoji: ${emoji}\n> Style: ${validStyle}\n> Code: ${data.data.code || "-"}`,
        m,
        { type: "image", contextInfo: saluranCtx() },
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
