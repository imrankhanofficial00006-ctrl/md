// cr: Abdul MD
// tools/debiner — ek file: metadata + code feature (gabungan se engine7/plugins/tools/debiner.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "debiner",
  "command": [
    "debiner",
    "bintotext",
    "bin2teks",
    "decodebiner"
  ],
  "category": "tools",
  "desc": "Change code binary ban gaya Text",
  "usage": ".debiner <binary>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 2,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/debiner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/debiner.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "debiner",
    alias: ["bintotext", "bin2teks", "decodebiner"],
    category: "tools",
    description: "Change code binary ban gaya text",
    usage: ".debiner <binary>",
    example: ".debiner 01001000 01100101",
    isOwner: false, isPremium: false, isGroup: false, isPrivate: false,
    cooldown: 2, energi: 0, isEnabled: true,
  };
  
  async function handler(m) {
    const input = String(m.args?.join(" ") || m.text || "").trim();
    if (!input) return m.reply(`📝 *DECODE BINARY*\n\nMisaal: ${m.prefix}debiner 01001000 01100101`);
    const parts = input.split(/\s+/);
    if (parts.some(v => !/^[01]+$/.test(v))) {
      return m.reply("❌ Binary sirf ijazat contains 0 aur 1, dipisahkan spasi.");
    }
    try {
      const text = parts.map(v => String.fromCodePoint(parseInt(v, 2))).join("");
      await m.react?.("📝");
      return m.reply(`📝 *DECODE BINARY*\n\nInput:\n\`${input.slice(0, 500)}\`\n\nOutput:\n${text}`);
    } catch (e) {
      return m.reply(`❌ Binary ghalat hai: ${e.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
