// cr: Abdul MD
// tools/proxy — ek file: metadata + code feature (gabungan se engine7/plugins/tools/proxy.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "proxy",
  "command": [
    "proxy"
  ],
  "category": "tools",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/proxy", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/proxy.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /**
   ╔══════════════════════
        ⧉  [proxy] — [tools]
  ╚══════════════════════
  
    ✺ Type     : Plugin ESM
    ✺ Creator  : Abdul MD
    ✺ API     : https://zelapioffciall.koyeb.app
  */
  
  const pluginConfig = {
    name: "proxy",
    alias: [],
    category: "tools",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || "."; 
      try {
          await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
          
          const response = await fetch('https://zelapioffciall.koyeb.app/random/proxy');
          if (!response.ok) {
              throw new Error(`🍂 *HTTP Error!* Status: ${response.status}`);
          }
          
          const data = await response.json();
          
          if (!data.status || !data.proxy) {
              throw new Error('🍂 *Response API ghalat hai!* Format data nahi ke mutabiq');
          }
          
          const proxy = data.proxy;
          const message = `
  ✅ *PROXY Kamyab Mila!*
  
  📍 *IP Address:* ${proxy.ip}
  🚪 *Port:* ${proxy.port}
  🌍 *Country:* ${proxy.country}
  🏢 *Organization:* ${proxy.org}
  ⚡ *Latency:* ${proxy.latency} ms
  🕵️ *Anonymity:* ${proxy.anonymity}
  🔗 *Full Address:* ${proxy.full}
          `.trim();
          
          await conn.reply(m.chat, message, m);
          
      } catch (error) {
          await conn.reply(m.chat, `🍂 *Nakaam fetch kar raha hai proxy!*\nError: ${error.message}`, m);
      } finally {
          await conn.sendMessage(m.chat, { react: { text: '', key: m.key } });
      }
  };
  
  handler.register = false; // true na agar maujood hai feature register ya list Bot mein mu.
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
