// cr: Abdul MD
// owner/listgcprem — ek file: metadata + code feature (gabungan se engine8/plugins/owner/listgcprem.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "listgcprem",
  "command": [
    "listgcprem",
    "listpremgc",
    "gcpremlist",
    "daftargcprem"
  ],
  "category": "owner",
  "desc": "dekhein List Group premium",
  "usage": ".listgcprem\n.listgcprem clean (delete karein jo expired)",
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
module.exports = __hm.plugin("owner/listgcprem", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/listgcprem.js'
  const __hmExports = {};
  const { listPremiumGroups, formatRemaining, pruneExpired } = require("../../lib/ext/src/lib/haimiya-premium-group.js");
  
  const pluginConfig = {
    name: "listgcprem",
    alias: ["listpremgc", "gcpremlist", "daftargcprem"],
    category: "owner",
    description: "Dekhein list group premium",
    usage: ".listgcprem\n.listgcprem clean (delete karein jo expired)",
    example: ".listgcprem",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function statusEmoji(g) {
    if (g.isLifetime) return "♾️";
    const diff = (g.expiredAt || 0) - Date.now();
    if (diff <= 0) return "❌";
    if (diff <= 259200000) return "⚠️";
    return "✅";
  }
  
  async function handler(m) {
    const arg = (m.args?.[0] || "").toLowerCase();
    let cleaned = 0;
    if (["clean", "clean karein", "clear"].includes(arg)) {
      cleaned = pruneExpired();
    }
  
    const groups = listPremiumGroups();
  
    if (groups.length === 0) {
      return m.reply(
        `💎 *List PREMIUM Group*\n\n` +
          (cleaned ? `🧹 ${cleaned} group expired cleaned\n\n` : "") +
          `Abhi nahi maujood hai group premium\n` +
          `Add karein ke sath: *${m.prefix}addpremgc <link/id> <durasi>*`,
      );
    }
  
    const sorted = groups.sort((a, b) => {
      if (a.isLifetime && !b.isLifetime) return 1;
      if (!a.isLifetime && b.isLifetime) return -1;
      return (a.expiredAt || 0) - (b.expiredAt || 0);
    });
  
    const active = sorted.filter(
      (g) => g.isLifetime || (g.expiredAt || 0) > Date.now(),
    ).length;
    const expired = sorted.length - active;
  
    let txt = `💎 *List PREMIUM Group*\n\n`;
    if (cleaned) txt += `🧹 ${cleaned} group expired cleaned\n\n`;
  
    sorted.forEach((g, i) => {
      const expStr = g.isLifetime
        ? "Permanent"
        : new Date(g.expiredAt).toLocaleString("id-ID");
      txt += `*${i + 1}.* ${statusEmoji(g)} *${g.name || "Unknown"}*\n`;
      txt += `   ID      : ${g.id.split("@")[0]}\n`;
      txt += ` Remaining : ${formatRemaining(g)}\n`;
      txt += `   Expired : ${expStr}\n\n`;
    });
  
    txt += `Total: *${sorted.length}* group (✅ ${active} Active`;
    if (expired) txt += ` • ❌ ${expired} expired`;
    txt += `)\n\n`;
    txt += `💡 Delete karein: *${m.prefix}delgcprem <number>*`;
    if (expired) txt += `\n💡 Clean karein expired: *${m.prefix}listgcprem clean*`;
  
    return m.reply(txt);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
