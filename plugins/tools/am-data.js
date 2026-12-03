// cr: Abdul MD
// tools/am-data — ek file: metadata + code feature (gabungan se engine4/plugins/tools/am-data.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "am-data",
  "command": [
    "am-data",
    "alightmotion-data"
  ],
  "category": "tools",
  "desc": "dekhein data project Alight Motion se link share",
  "usage": ".am-data <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [
      "obscura"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/am-data", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/am-data.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e4.js"));
  const config = __hmDef(require("../../lib/ext/config.e4.js"));
  
  const pluginConfig = {
    name: "am-data",
    alias: ["alightmotion-data"],
    category: "tools",
    description: "Dekhein data project Alight Motion se link share",
    usage: ".am-data <url>",
    example: ".am-data https://alightcreative.com/am/share/...",
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  const API = "https://api.obscuraworks.org/api/tools/amdata";
  const KEY = config.APIkey.obscura;
  
  function fmtSize(b) {
    if (!b) return "-";
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(1) + " MB";
  }
  
  function fmtDate(ts) {
    if (!ts?._seconds) return "-";
    return new Date(ts._seconds * 1000).toLocaleDateString("id-ID", {
      dateStyle: "long",
    });
  }
  
  async function handler(m, { sock }) {
    const url = m.text?.trim();
    if (!url || !url.includes("alightcreative.com")) {
      return m.reply(
        `📱 *ᴀʟɪɢʜᴛ ᴍᴏᴛɪᴏɴ ᴅᴀᴛᴀ*\n\n` +
          `- Dekhein info project AM se link share\n` +
          `- URL daalein share Alight Motion\n\n` +
          `\`${m.prefix}am-data <url>\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: {
          Accept: "application/json, image/*, audio/*, video/*",
          Authorization: `Bearer ${KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });
  
      const res = await r.json();
      const d = res?.data;
      const info = d?.info;
  
      if (!res?.status || !info) {
        m.react("❌");
        return m.reply(
          `📱 *ɢᴀɢᴀʟ ᴍᴇᴍʙᴀᴄᴀ ᴅᴀᴛᴀ*\n\n` + `- Make sure karein URL share valid`,
        );
      }
  
      m.react("✅");
  
      const projects =
        info.projects
          ?.map((p) => `  - *${p.title}* (${p.type}, ${fmtSize(p.size)})`)
          .join("\n") || " - Maujood nahi hai";
  
      const effects = info.requiredEffects?.length
        ? info.requiredEffects.slice(0, 8).join(", ") +
          (info.requiredEffects.length > 8
            ? `, +${info.requiredEffects.length - 8} dobara`
            : "")
        : "-";
  
      let msg =
        `📱 *ᴀʟɪɢʜᴛ ᴍᴏᴛɪᴏɴ ᴅᴀᴛᴀ*\n\n` +
        `- *Unwan* → ${info.title || "-"}\n` +
        `- *Size* → ${fmtSize(info.size)}\n` +
        `- *Download* → ${info.downloads ?? 0}x\n` +
        `- *Likes* → ${info.likes ?? 0}\n` +
        `- *Version* → \`${info.amVersionString || "-"}\`\n` +
        `- *Platform* → ${info.amPlatform || "-"}\n` +
        `- *Max FF* → v${info.maxFFVer || "-"}\n` +
        `- *Tareekh* → ${fmtDate(info.shareDate)}\n\n` +
        `🎬 *Project*\n${projects}\n\n` +
        `✨ *Effects* → ${effects}`;
  
      if (info.largeThumbUrl) {
        await sock.sendMedia(m.chat, info.largeThumbUrl, null, m, {
          type: "image",
          caption: msg,
        });
      } else {
        m.reply(msg);
      }
    } catch (e) {
      console.log(e);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
