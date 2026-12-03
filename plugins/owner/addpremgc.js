// cr: Abdul MD
// owner/addpremgc — ek file: metadata + code feature (gabungan se engine8/plugins/owner/addpremgc.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "addpremgc",
  "command": [
    "addpremgc",
    "addgcprem",
    "premgc",
    "addpremiumgc"
  ],
  "category": "owner",
  "desc": "Jadikan Group premium (tamam member sakta use karein Feature premium)",
  "usage": ".addpremgc <link/id grup> <durasi>\n.addpremgc <durasi> (andar Group)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addpremgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addpremgc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { parseDuration, formatDuration, resolveGroupId } = require("../../lib/ext/src/lib/haimiya-sewa.js");
  const { addPremiumGroup, normalizeGroupId } = require("../../lib/ext/src/lib/haimiya-premium-group.js");
  
  const pluginConfig = {
    name: "addpremgc",
    alias: ["addgcprem", "premgc", "addpremiumgc"],
    category: "owner",
    description: "Jadikan group premium (sab member sakta hai istemal karein feature premium)",
    usage: ".addpremgc <link/id grup> <durasi>\n.addpremgc <durasi> (andar Group)",
    example: ".addpremgc https://chat.whatsapp.com/xxx 30d",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const DURATION_RE = /^(\d+[sSiIdDmMyYhH]|lifetime|permanent|forever|unlimited)$/i;
  
  // parseDuration default Rent abhi nahi supporting second, toh ditangani yahan
  function parseDur(str) {
    const sm = String(str).match(/^(\d+)[sS]$/);
    if (sm) return Date.now() + parseInt(sm[1], 10) * 1000;
    return parseDuration(str);
  }
  
  function fmtDur(str) {
    const sm = String(str).match(/^(\d+)[sS]$/);
    if (sm) return `${sm[1]} second`;
    return formatDuration(str);
  }
  
  function helpText(prefix) {
    return (
      `💎 *Add karein PREMIUM Group*\n\n` +
      `Format: *${prefix}addpremgc <link/id> <durasi>*\n` +
      `Di mein group: *${prefix}addpremgc <durasi>*\n\n` +
      `*FORMAT DURATION:*\n` +
      `• 30s = 30 second\n` +
      `• 30i = 30 minute\n` +
      `• 12h = 12 ghanta\n` +
      `• 7d = 7 din\n` +
      `• 1m = 1 mahina (30 din)\n` +
      `• 1y = 1 saal\n` +
      `• lifetime = Permanent\n\n` +
      `*CONTOH:*\n` +
      `• ${prefix}addpremgc https://chat.whatsapp.com/xxx 30d\n` +
      `• ${prefix}addpremgc 120363408577012139 7d\n` +
      `• ${prefix}addpremgc 30d _(di mein group)_\n\n` +
      `💡 Agar Duration nahi filled, default *30 din*.\n` +
      `💡 Agar group ho chuka premium, durasinya *shamil kiya gaya* (perpanjang).`
    );
  }
  
  async function handler(m, { sock }) {
    const args = m.args || [];
    let durationStr = args.find((a) => DURATION_RE.test(a)) || null;
    const input = args.find((a) => !DURATION_RE.test(a)) || null;
  
    let groupId = null;
    let groupName = null;
  
    if (input) {
      await m.react("🕕");
      const resolved = await resolveGroupId(sock, input);
      if (!resolved) {
        await m.react("❌");
        return m.reply(`❌ Link ghalat hai ya group nahi mila`);
      }
      groupId = resolved.id;
      groupName = resolved.name;
    } else if (m.isGroup) {
      groupId = m.chat;
      groupName = m.groupName || null;
    } else {
      return m.reply(helpText(m.prefix));
    }
  
    groupId = normalizeGroupId(groupId);
    if (!groupId || groupId === "@g.us") {
      return m.reply(`❌ ID group ghalat hai`);
    }
  
    if (!durationStr) durationStr = "30d";
    const expiredAt = parseDur(durationStr);
    if (expiredAt === null) {
      return m.reply(`❌ Format Duration ghalat\n\n${helpText(m.prefix)}`);
    }
    const durationMs = expiredAt === Infinity ? 0 : expiredAt - Date.now();
  
    try {
      // koshish karein lein naam group Latest agar abhi nahi maujood hai
      if (!groupName || groupName === "Unknown") {
        try {
          const meta = await sock.groupMetadata(groupId);
          if (meta?.subject) groupName = meta.subject;
        } catch {}
      }
  
      const { extended, data } = addPremiumGroup({
        groupId,
        name: groupName,
        expiredAt,
        durationMs,
        addedBy: m.sender,
      });
  
      const expiredStr = data.isLifetime
        ? "Permanent"
        : new Date(data.expiredAt).toLocaleString("id-ID");
  
      let text = `✅ *PREMIUM Group ${extended ? "DIPERPANJANG" : "ADDED"}*\n\n`;
      text += `╭─〔 Detail 〕\n`;
      text += `│ Group    : *${data.name}*\n`;
      text += `│ ID      : ${groupId.split("@")[0]}\n`;
      text += `│ Duration : *${fmtDur(durationStr)}*\n`;
      text += `│ Expired : *${expiredStr}*\n`;
      text += `╰──\n\n`;
      text += `💎 Sab member group ye abhi sakta hai istemal karein feature premium.`;
  
      await m.react("💎");
      await m.reply(text);
  
      // kabari group targetnya agar command executed se chat doosra
      if (m.chat !== groupId) {
        try {
          await sock.sendMessage(groupId, {
            text:
              `💎 *Group Ye Abhi PREMIUM*\n\n` +
              `Sab member sakta hai istemal karein feature premium.\n` +
              `Expired: *${expiredStr}*`,
          });
        } catch {}
      }
    } catch (error) {
      await m.react("☢");
      console.error("[addpremgc] Error:", error.message);
      await m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
