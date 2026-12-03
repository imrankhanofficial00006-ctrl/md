// cr: Abdul MD
// fun/shoot — ek file: metadata + code feature (gabungan se engine3/plugins/fun/shoot.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "shoot",
  "command": [
    "nembak",
    "propose"
  ],
  "category": "fun",
  "desc": "Shooting koi shakhs ke liye Dating",
  "usage": ".tembak @tag",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/tembak", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tembak.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "tembak",
    alias: ["nembak", "propose"],
    category: "fun",
    description: "Shooting koi shakhs ke liye Dating",
    usage: ".tembak @tag",
    example: ".tembak @628xxx",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 30,
    energi: 1,
    isEnabled: true,
  };
  
  if (!global.tembakSessions) global.tembakSessions = {};
  
  const SESSION_TIMEOUT = 3600000;
  const romanticQuotes = [
    "Aku bukan pilot, tapi aku bisa buat hatimu terbang tinggi bersamaku 💕",
    "Aap pata kyun Mujhe pasand hai Rain? Kyunki Rain wo jaise aap, thanda mein Heart 🌧️",
    "Aap hai Reason kyun main muskurahat baghair wajah 😊",
    "Agar aap Star, Main chahta hoon toh Sky jo hamesha nemenin aap ✨",
    "Main nahi zaroorat hai GPS, kyunki hatiku ho chuka nunjuk ke arahmu 💘",
    "Aap pata bedanya aap sama Coffee? Coffee banayein melek, aap banayein main nahi sakta sleep mikirin aap ☕",
    "Ijazat pinjam hatimu? Wada bakal dijaga selamanya 💖",
    "Agar pyaar wo hai Song, aap hai melodi terindahnya 🎵",
    "Main zaroorat hai 3 hal: Sun, Month, aur Aap. Sun ke liye afternoon, Month ke liye night, Aap ke liye selamanya 🌙",
    "Aap hai puzzle aakhri jo kubutuhkan ke liye melengkapi hidupku 🧩",
  ];
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const args = m.args || [];
  
    let targetJid = null;
  
    if (m.quoted) {
      targetJid = m.quoted.sender;
    } else if (m.mentionedJid?.[0]) {
      targetJid = m.mentionedJid[0];
    } else if (args[0]) {
      let num = args[0].replace(/[^0-9]/g, "");
      if (num.length > 5 && num.length < 20) {
        targetJid = num + "@s.whatsapp.net";
      }
    }
  
    if (!targetJid) {
      return m.reply(
        `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
          `> \`${m.prefix}shoot @tag\`\n\n` +
          `> Misaal:\n` +
          `> \`${m.prefix}shoot @628xxx\`\n` +
          `> Paigham ko reply karein + \`${m.prefix}tembak\``,
      );
    }
  
    if (targetJid === m.sender) {
      return m.reply(`Nahi sakta hai shooting diri khud!`);
    }
  
    if (targetJid === m.botNumber) {
      return m.reply(`Bot nahi sakta hai Dating!`);
    }
  
    let senderData = db.getUser(m.sender) || {};
    let targetData = db.getUser(targetJid) || {};
  
    if (!senderData.fun) senderData.fun = {};
    if (!targetData.fun) targetData.fun = {};
  
    if (senderData.fun.pasangan) {
      const partnerData = db.getUser(senderData.fun.pasangan);
      if (partnerData?.fun?.pasangan === m.sender) {
        return m.reply(
          `❌ *sᴜᴅᴀʜ ᴘᴜɴʏᴀ ᴘᴀsᴀɴɢᴀɴ*\n\n` +
            `Pasanganmu: @${senderData.fun.pasangan.split("@")[0]}\n` +
            `Putus pehle sama ${partnerData.name} ke sath Method: \`${m.prefix}putus\``,
          { mentions: [senderData.fun.pasangan] },
        );
      }
    }
  
    if (targetData.fun.pasangan && targetData.fun.pasangan !== m.sender) {
      const targetPartner = db.getUser(targetData.fun.pasangan);
      if (targetPartner?.fun?.pasangan === targetJid) {
        return m.reply(
          `💔 *ᴅɪᴀ sᴜᴅᴀʜ ᴘᴀᴄᴀʀᴀɴ*\n\n` +
            `Pasangannya: @${targetData.fun.pasangan.split("@")[0]}`,
          { mentions: [targetData.fun.pasangan] },
        );
      }
    }
  
    if (
      targetData.fun.tembakTarget === m.sender ||
      targetData.fun.pasangan === m.sender
    ) {
      senderData.fun.pasangan = targetJid;
      targetData.fun.pasangan = m.sender;
  
      db.setUser(m.sender, senderData);
      db.setUser(targetJid, targetData);
  
      delete global.tembakSessions[`${m.chat}_${targetJid}`];
  
      await m.react("💕");
      return m.reply(
        `💕 *CIE CIEE :3*\n\n` +
          `@${m.sender.split("@")[0]} aur @${targetJid.split("@")[0]} Official Dating !\n\n` +
          `Umeed hai langgeng yak! 💍`,
        { mentions: [m.sender, targetJid] },
      );
    }
  
    senderData.fun.tembakTarget = targetJid;
    if (!senderData.fun.tembakCount) senderData.fun.tembakCount = 0;
    senderData.fun.tembakCount++;
    db.setUser(m.sender, senderData);
  
    global.tembakSessions[`${m.chat}_${targetJid}`] = {
      shooter: m.sender,
      target: targetJid,
      chat: m.chat,
      timestamp: Date.now(),
    };
  
    await m.react("💘");
  
    const ctx = saluranCtx();
    ctx.mentionedJid = [targetJid, m.sender];
    const sentMsg = await m.reply(
      `💘 *Maujood hai Jo NEMBAK NIHH*\n\n` +
        `Hei @${targetJid.split("@")[0]} , aap shot ki taraf se @${m.sender.split("@")[0]} nichh\n\n` +
        `⏱️ Valid hai *1 ghanta* se abhi\n` +
        `istemal karein: \`${m.prefix}accept\` / \`${m.prefix}tolak\``,
      { contextInfo: ctx },
    );
  
    if (sentMsg?.key?.id) {
      global.tembakSessions[`${m.chat}_${targetJid}`].messageId = sentMsg.key.id;
    }
  }
  
  async function answerHandler(m, sock) {
    if (!m.body) return false;
  
    const text = m.body.trim().toLowerCase();
    if (text !== "terima" && text !== "tolak") return false;
    if (!m.quoted) return false;
  
    const db = getDatabase();
  
    const allSessions = Object.entries(global.tembakSessions || {}).filter(
      ([key, val]) => val.target === m.sender && val.chat === m.chat,
    );
  
    if (allSessions.length === 0) return false;
  
    const validSession = allSessions.find(([key, val]) => {
      return Date.now() - val.timestamp < 3600000;
    });
  
    if (!validSession) return false;
  
    const [sessKey, sessData] = validSession;
  
    if (text === "terima") {
      let shooterData = db.getUser(sessData.shooter) || {};
      let targetData = db.getUser(m.sender) || {};
  
      if (!shooterData.fun) shooterData.fun = {};
      if (!targetData.fun) targetData.fun = {};
  
      shooterData.fun.pasangan = m.sender;
      targetData.fun.pasangan = sessData.shooter;
  
      db.setUser(sessData.shooter, shooterData);
      db.setUser(m.sender, targetData);
  
      delete global.tembakSessions[sessKey];
  
      await m.react("💕");
      await m.reply(
        `💕 *WIDIHHHH, CIE CIE RECEIVED* @${sessData.shooter.split("@")[0]}\n\n` +
          `@${m.sender.split("@")[0]} aur @${sessData.shooter.split("@")[0]} Official Dating\n\n` +
          `Umeed hai langgeng aur khush 💍`,
        { mentions: [m.sender, sessData.shooter] },
      );
  
      return true;
    }
  
    if (text === "tolak") {
      let shooterData = db.getUser(sessData.shooter) || {};
      let targetData = db.getUser(m.sender) || {};
  
      if (!shooterData.fun) shooterData.fun = {};
      if (!targetData.fun) targetData.fun = {};
  
      delete shooterData.fun.pasangan;
      delete shooterData.fun.tembakTarget;
      delete targetData.fun.pasangan;
  
      db.setUser(sessData.shooter, shooterData);
      db.setUser(m.sender, targetData);
  
      delete global.tembakSessions[sessKey];
  
      await m.react("💔");
      await m.reply(
        `💔 *WADUHH, Jo SABAR YAK* @${sessData.shooter.split("@")[0]}\n\n` +
          `@${m.sender.split("@")[0]} rejected @${sessData.shooter.split("@")[0]} ke taur par pacarnya\n\n` +
          `Sabar ya, abhi bhi bohot jo doosra! 😢`,
        { mentions: [m.sender, sessData.shooter] },
      );
      return true;
    }
  
    return false;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "answerHandler", { enumerable: true, get: () => answerHandler });
  return __hmExports
})
