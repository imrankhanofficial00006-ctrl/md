// cr: Abdul MD
// tools/getpaste — ek file: metadata + code feature (gabungan se engine3/plugins/tools/getpaste.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "getpaste",
  "command": [
    "getpaste",
    "getpb",
    "pastebin"
  ],
  "category": "tools",
  "desc": "Lein Content se Pastebin",
  "usage": ".getpaste <link pastebin>",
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
module.exports = __hm.plugin("tools/getpaste", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/getpaste.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const timeHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-time.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "getpaste",
    alias: ["pastebin", "getpb"],
    category: "tools",
    description: "Lein Content se Pastebin",
    usage: ".getpaste <link pastebin>",
    example: ".getpaste https://pastebin.com/Gu8RZaqv",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  class GetPastebin {
    constructor() {
      this.url = "https://pastebin.com/raw/";
    }
  
    _id(link) {
      const match = link.match(/pastebin\.com\/(?:raw\/)?([a-zA-Z0-9]+)/);
      return match ? match[1] : link;
    }
  
    async fetch(link) {
      const id = this._id(link);
      if (!id) return null;
  
      try {
        const req = await fetch(this.url + id);
        if (!req.ok) return null;
        return await req.text();
      } catch {
        return null;
      }
    }
  }
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
  
    if (!text || !text.includes("pastebin.com")) {
      return m.reply(
        `📋 *ɢᴇᴛ ᴘᴀsᴛᴇʙɪɴ*\n\n` +
        `> Link daalein Pastebin jo valid\n\n` +
        `> Misaal: \`${m.prefix}getpaste https://pastebin.com/Gu8RZaqv\``,
      );
    }
  
    m.react("📋");
  
    try {
      const data = await new GetPastebin().fetch(text);
      await m.reply(data);
      m.react("✅");
    } catch (err) { globalThis.__haimiyaCatch?.(err);
      m.react('☢');
      m.reply(te(m.prefix, m.command, m.pushName))
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
