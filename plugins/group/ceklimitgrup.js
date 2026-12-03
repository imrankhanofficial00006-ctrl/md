// cr: Abdul MD
// group/ceklimitgrup — ek file: metadata + code feature (gabungan se engine8/plugins/group/ceklimitgrup.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "ceklimitgrup",
  "command": [
    "ceklimitgrup",
    "limitgrup",
    "ceklimitgroup",
    "limitgroup"
  ],
  "category": "group",
  "desc": "dekhein List limit (Energy) member Group mein ye.",
  "usage": ".ceklimitgrup",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/ceklimitgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ceklimitgrup.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  
  const pluginConfig = {
      name: "ceklimitgrup",
      alias: ["limitgrup", "ceklimitgroup", "limitgroup"],
      category: "group",
      description: "dekhein list limit (taqat) member Group mein ye.",
      usage: ".ceklimitgrup",
      example: ".ceklimitgrup",
      isOwner: false,
      isPremium: false,
      isAdmin: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true,
  };
  
  async function handler(m, { sock }) {
      const db = getDatabase();
  
      const metadata = await sock.groupMetadata(m.chat);
      const participants = metadata?.participants || [];
  
      if (participants.length === 0) {
          return m.reply(
              `*Check karein LIMIT Group*\n\n> Nahi sakta hai read karta hai data member group ye.`,
          );
      }
  
      const list = participants.map((p) => {
          const jid = p.id;
          const user = db.getUser(jid);
          const energi = user?.energi ?? null;
          const isPremium = user?.isPremium ?? false;
          const name = user?.name || jid.split("@")[0];
          return { jid, name, energi, isPremium };
      });
  
      const sorted = list.slice().sort((a, b) => {
          if (a.energi === null && b.energi === null) return 0;
          if (a.energi === null) return 1;
          if (b.energi === null) return -1;
          if (a.energi === -1 && b.energi === -1) return 0;
          if (a.energi === -1) return 1;
          if (b.energi === -1) return -1;
          return a.energi - b.energi;
      });
  
      let txt = `*Check karein LIMIT Group*\n${metadata.subject ? `Group: *${metadata.subject}*\n` : ""}Total member: *${sorted.length}*\n\n`;
  
      for (let i = 0; i < sorted.length; i++) {
          const u = sorted[i];
          let status;
          if (u.energi === null) {
              status = "abhi registered nahi hai";
          } else if (u.energi === -1) {
              status = "♾️ UNLIMITED";
          } else {
              status = `${u.energi}`;
          }
          const tag = u.isPremium ? " 💎" : "";
  
          txt += `${i + 1}. @${u.jid.split("@")[0]}${tag} — Limit: *${status}*\n`;
      }
  
      const terdaftar = sorted.filter((u) => u.energi !== null && u.energi !== -1);
      const totalSisa = terdaftar.reduce((a, u) => a + u.energi, 0);
  
      txt += `\n> Total remaining limit member Registered: *${totalSisa}*`;
  
      const mentions = sorted.map((u) => u.jid);
      await m.reply(txt, { mentions });
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
