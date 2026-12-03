// cr: Abdul MD
// canvas/codesnap — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/codesnap.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "codesnap",
  "command": [
    "codesnap"
  ],
  "category": "image",
  "desc": "Banayein Image cuplikan code",
  "usage": ".codesnap <code>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/codesnap", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/codesnap.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  const pluginConfig = {
    name: "codesnap",
    alias: [],
    category: "image",
    description: "Banayein tasveer cuplikan code",
    usage: ".codesnap <code>",
    example: ".codesnap console.log('hello')",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const code = m.text?.trim() || m.quoted?.text?.trim();
  
    if (!code) {
      return m.reply(`⚠️ Meherbani kar ke daalein kodenya!\nMisaal: \`${m.prefix}${m.command} console.log('hello')\``);
    }
  
    await m.react("🕕");
    
    try {
      const form = new FormData();
      form.append("code", code);
  
      const img = await axios.post(
        "https://carbonara.solopov.dev/api/cook",
        form,
        {
          headers: {
            ...form.getHeaders(),
            Accept: "image/png"
          },
          responseType: "arraybuffer"
        }
      );
  
      const buffer = Buffer.from(img.data);
      await sock.sendMessage(m.chat, { image: buffer, caption: "💻 *CodeSnap*" }, { quoted: m });
      await m.react("✅");
  
    } catch (err) {
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
