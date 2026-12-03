// cr: Abdul MD
// tools/dafont — ek file: metadata + code feature (gabungan se engine3/plugins/tools/dafont.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "dafont",
  "command": [
    "daffont",
    "carifont"
  ],
  "category": "tools",
  "desc": "search karein aur Download font se DaFont",
  "usage": ".dafont <nama font>",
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
    "scrapers": [
      "dafont"
    ],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/dafont", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dafont.js'
  const __hmExports = {};
  const { DaFont } = require("../../lib/ext/src/scraper/dafont.js");
  
  if (!global.dafontSessions) global.dafontSessions = {};
  
  const SESSION_TIMEOUT = 120000;
  
  function getSessionKey(jid) {
    return String(jid || "").replace(/[^0-9]/g, "") || String(jid).toLowerCase();
  }
  
  function getSession(jid) {
    const key = getSessionKey(jid);
    return global.dafontSessions[key] || null;
  }
  
  function setSession(jid, data) {
    const key = getSessionKey(jid);
    clearSession(jid);
    global.dafontSessions[key] = {
      data,
      chat: null,
      startedAt: Date.now(),
      timeout: setTimeout(() => {
        delete global.dafontSessions[key];
      }, SESSION_TIMEOUT),
    };
    return global.dafontSessions[key];
  }
  
  function clearSession(jid) {
    const key = getSessionKey(jid);
    const session = global.dafontSessions[key];
    if (session?.timeout) clearTimeout(session.timeout);
    delete global.dafontSessions[key];
  }
  
  const pluginConfig = {
    name: "dafont",
    alias: ["font", "daffont", "carifont"],
    category: "tools",
    description: "Talash karein aur Download font se DaFont",
    usage: ".dafont <naam font>",
    example: ".dafont arial",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ");
    if (!text) {
      m.react("❌");
      return m.reply(
        `🔤 *DaFont Talash*\n\n` +
          `Talash karein font se DaFont, phir reply number banayein download.\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}dafont <naam font>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}dafont arial*\n` +
          `> *${m.prefix}dafont horror*\n\n` +
          `_Setelah list appeared, reply paigham bot ke sath number font banayein download_`
      );
    }
  
    m.react("🕕");
  
    try {
      const result = await DaFont(text);
  
      if (!result.status) {
        m.react("☢");
        return m.reply(`❌ *DaFont Nakaam*\n\n> ${result.error}`);
      }
  
      const items = result.results.slice(0, 10);
  
      let txt = `🔤 *DaFont — ${result.count} Font Mila*\n\n`;
      txt += `> Talash: *${text}*\n\n`;
  
      items.forEach((v, i) => {
        txt += `*${i + 1}.* ${v.name}\n`;
        txt += `   ├ 👤 Author: ${v.author}\n`;
        txt += `   ├ 📥 Downloads: ${v.downloads || "-"}\n`;
        txt += `   └ 📜 License: ${v.license || "-"}\n`;
      });
  
      txt += `\n_Message ko reply karein ye ke sath number font banayein download file-nya_`;
  
      const session = setSession(m.sender, items);
      session.chat = m.chat;
  
      await m.reply(txt);
      m.react("✅");
    } catch (e) { globalThis.__haimiyaCatch?.(e);
      console.error(e);
      m.react("☢");
      m.reply("❌ Nakaam talash kar raha font, koshish karein dobara baad mein");
    }
  }
  
  async function dafontAnswerHandler(m, sock) {
    const session = getSession(m.sender);
    if (!session) return false;
    if (m.chat !== session.chat) return false;
  
    const text = (m.body || m.text || "").trim();
    const index = parseInt(text) - 1;
  
    if (isNaN(index) || index < 0 || index >= session.data.length) return false;
  
    const v = session.data[index];
  
    let detail = `🔤 *${v.name}*\n\n` +
      `> 👤 Author: ${v.author}\n` +
      `> 📥 Downloads: ${v.downloads || "-"}\n` +
      `> 📜 License: ${v.license || "-"}`;
  
    if (v.preview) {
      await sock.sendMedia(m.chat, v.preview, detail, m, { type: "image" });
    } else {
      await m.reply(detail);
    }
  
    if (v.download) {
      await sock.sendMessage(
        m.chat,
        {
          document: { url: v.download },
          fileName: v.name + ".zip",
          mimetype: "application/zip",
        },
        { quoted: m },
      );
    }
  
    clearSession(m.sender);
    return true;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "dafontAnswerHandler", { enumerable: true, get: () => dafontAnswerHandler });
  Object.defineProperty(__hmExports, "clearSession", { enumerable: true, get: () => clearSession });
  return __hmExports
})
