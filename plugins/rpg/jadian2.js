// cr: Abdul MD
// rpg/jadian2 — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/jadian2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "tembak2",
  "command": [
    "tembak2",
    "terima2",
    "tolak2",
    "putus2",
    "pasangan2"
  ],
  "category": "rpg",
  "desc": "Feature connection: shoot, accept, reject karein, putus, aur check karein Partner",
  "usage": ".tembak @tag\\n.accept\\n.reject karein\\n.putus\\n.Partner",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/jadian2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/jadian2.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const kataTembak = [
    `Hai.
 
 Main chahte hain honest ke bare mein koi cheez.
 
 Dauran ye main mehsoos kar raha hai nyaman waqt chat karein aur menghabiskan waqt denganmu.
 
 Main ke paas hai Feeling zyada se sekadar dost.
 
 Toh...
 
 Maukah aap ban gaya pasanganku? ❤️`,
  
    `Main nahi clever merangkai Word.
 
 Lekin main chahte hain keh raha hai kya jo asal mein main feel karein.
 
 Semakin purana mengenalmu, semakin main sadar agar aap hai shakhs jo spesial bagiku.
 
 Kyunke wo main memberanikan diri ke liye pooch raha hai.
 
 Maukah aap ban gaya pasanganku? 💖`,
  
    `Shuru mein main menganggap hum sirf dost normal.
 
 Lekin waqt bana raha perasaanku changed.
 
 Aap hamesha kamyab bana raha hariku terasa zyada accha.
 
 Din ye main chahte hain honest.
 
 Main menyukaimu.
 
 Maukah aap ban gaya pasanganku? 🌹`,
  
    `Mein har waqt jo hum lalui saath, main hamesha find kiya Reason naya ke liye mengagumimu.
 
 Nahi hai kyunke aap sempurna.
 
 Lekin kyunke aap hai khud khud.
 
 Main nahi chahte hain lagatar save kar raha hai Feeling ye akela.
 
 Maukah aap ban gaya pasanganku? ❤️`,
  
    `Shayad ye sunayi de raha hai achanak.
 
 Lekin main ho chuka sirf purana save kar raha hai Feeling ye.
 
 Main pasand caramu baat kar raha hai.
 Main pasand caramu bersikap.
 Aur main pasand kehadiranmu.
 
 Toh din ye main select kar raha hai ke liye honest.
 
 Maukah aap ban gaya pasanganku? 💕`,
  ];
  
  const pluginConfig = {
    name: "tembak2",
    alias: ["terima2", "tolak2", "putus2", "pasangan2"],
    category: "rpg",
    description: "Feature connection: shoot, accept, reject karein, putus, aur check karein Partner",
    usage:
      ".tembak @tag\n.accept\n.reject karein\n.putus\n.Partner",
    example: ".tembak @6281234567890",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function cleanJid(jid) {
    return String(jid || "").trim();
  }
  
  function numberOf(jid) {
    return cleanJid(jid).split("@")[0];
  }
  
  function getPending(user) {
    if (!user.rpg || typeof user.rpg !== "object") user.rpg = {};
    if (!user.rpg.tembak || typeof user.rpg.tembak !== "object") {
      user.rpg.tembak = null;
    }
    return user.rpg.tembak;
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
  
    const user = db.getUser(m.sender) || db.setUser(m.sender);
    if (!user) return m.reply("❌ Data user aap nahi Available.");
  
    const cmd = String(m.command || "").toLowerCase().replace(/2$/, "");
  
    if (cmd === "tembak") {
      const who = cleanJid(m.mentionedJid?.[0] || m.quoted?.sender);
  
      if (!who) return m.reply("Tag shakhs jo chahte hain shot");
      if (who === m.sender) return m.reply("Ga sakta hai nembak diri khud 😅");
  
      const target = db.getUser(who);
      if (!target) return m.reply("Target nahi mila");
  
      if (user.jadian) return m.reply("Aap ho chuka ke paas hai Partner 💔");
      if (target.jadian) return m.reply("Wo ho chuka ke paas hai Partner 💔");
  
      // Save karein request di data user target, nahi hai global.db.
      // Ke sath waise Fixed use karta hai database Abdul MD aur shamil hon autosave.
      target.rpg = target.rpg || {};
      target.rpg.tembak = {
        from: m.sender,
        time: Date.now(),
      };
      db.setUser(who, target);
      db.save();
  
      const surat = kataTembak[Math.floor(Math.random() * kataTembak.length)];
  
      return m.reply(
        `💌 @${numberOf(m.sender)} menyatakan perasaannya ko @${numberOf(who)}
  
  ${surat}
 
 ─────────────────
 
 Type karein *.terima* ke liye received
 Type karein *.tolak* ke liye rejected`,
        { mentions: [m.sender, who] },
      );
    }
  
    if (cmd === "terima") {
      const req = getPending(user);
  
      if (!req?.from) return m.reply("Nahi maujood hai jo shooting aap");
  
      const sender = db.getUser(req.from);
  
      if (!sender) {
        user.rpg.tembak = null;
        db.setUser(m.sender, user);
        db.save();
        return m.reply("Data Sender nahi mila");
      }
  
      if (sender.jadian) {
        user.rpg.tembak = null;
        db.setUser(m.sender, user);
        db.save();
        return m.reply("Wo ho chuka rakhta hai Partner");
      }
  
      user.jadian = true;
      user.pasangan = req.from;
      user.pacar = req.from;
      user.jadianTime = Date.now();
      user.rpg.tembak = null;
  
      sender.jadian = true;
      sender.pasangan = m.sender;
      sender.pacar = m.sender;
      sender.jadianTime = Date.now();
  
      db.setUser(m.sender, user);
      db.setUser(req.from, sender);
      db.save();
  
      return m.reply(
        `🎉 Mubarak!
 
 ❤️ @${numberOf(req.from)}
  ❤️ @${numberOf(m.sender)}
 
 Aap sab abhi Official berpacaran 💍`,
        { mentions: [req.from, m.sender] },
      );
    }
  
    if (cmd === "tolak") {
      const req = getPending(user);
  
      if (!req?.from) return m.reply("Nahi maujood hai jo shooting aap");
  
      user.rpg.tembak = null;
      db.setUser(m.sender, user);
      db.save();
  
      return m.reply(`💔 @${numberOf(req.from)} rejected`, {
        mentions: [req.from],
      });
    }
  
    if (cmd === "putus") {
      if (!user.jadian || !user.pasangan) {
        return m.reply("Aap ho raha nahi rakhta hai Partner");
      }
  
      const pasangan = user.pasangan;
      const target = db.getUser(pasangan);
  
      user.jadian = false;
      user.pasangan = "";
      user.pacar = "";
      user.jadianTime = 0;
  
      if (target) {
        target.jadian = false;
        target.pasangan = "";
        target.pacar = "";
        target.jadianTime = 0;
        db.setUser(pasangan, target);
      }
  
      db.setUser(m.sender, user);
      db.save();
  
      return m.reply(
        `💔 Connection @${numberOf(m.sender)} aur @${numberOf(pasangan)} ho chuka ended.`,
        { mentions: [m.sender, pasangan] },
      );
    }
  
    if (cmd === "pasangan") {
      if (!user.jadian || !user.pasangan) {
        return m.reply("Aap abhi nahi rakhta hai Partner");
      }
  
      const waktu = Math.max(0, Date.now() - (user.jadianTime || Date.now()));
      const hari = Math.floor(waktu / 86400000);
      const jam = Math.floor(waktu / 3600000) % 24;
      const menit = Math.floor(waktu / 60000) % 60;
  
      return m.reply(
        `💖 *STATUS CONNECTION*
 
 👤 Partner:
 @${numberOf(user.pasangan)}
  
  📅 Purana Jadian:
  ${hari} Din ${jam} Ghanta ${menit} Minute`,
        { mentions: [user.pasangan] },
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
