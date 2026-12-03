// cr: Abdul MD
// fun/reject karein — ek file: metadata + code feature (gabungan se engine3/plugins/fun/reject karein.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "reject karein",
  "command": [
    "reject",
    "no",
    "gaktau"
  ],
  "category": "fun",
  "desc": "Rejected tembakan se koi shakhs",
  "usage": ".tolak @tag",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/tolak", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tolak.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "tolak",
    alias: ["reject", "no", "gaktau"],
    category: "fun",
    description: "Rejected tembakan se koi shakhs",
    usage: ".tolak @tag",
    example: ".tolak @628xxx",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const rejectionQuotes = [
    "Sabar ya, yang lebih baik pasti datang! 🌟",
    "Abhi nahi Soulmate nahi berarti maujood nahi hai Soulmate 💪",
    "Move on! Bohot Fish sea mein! 🐟",
    "Jo sabar ya, pyaar sejati hoga aaya 💕",
    "Mat patah himmmat, Fixed himmmat! 🔥",
    "Penolakan hai start se Success 💪",
    "Abhi bhi bohot chance bahar sana! ✨",
    "Yaqeen abhi bhi maujood hai jo zyada cocok ke liye aap! 🌈",
  ];
  
  async function handler(m, { sock }) {
    const db = getDatabase();
  
    let shooterJid = null;
  
    if (m.quoted) {
      shooterJid = m.quoted.sender;
    } else if (m.mentionedJid?.[0]) {
      shooterJid = m.mentionedJid[0];
    }
  
    if (!shooterJid) {
      const sessions = global.tembakSessions || {};
      const mySession = Object.entries(sessions).find(
        ([key, val]) => val.target === m.sender && val.chat === m.chat,
      );
  
      if (mySession) {
        shooterJid = mySession[1].shooter;
      }
    }
  
    if (!shooterJid) {
      return m.reply(
        `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
          `> Paigham ko reply karein tembakan + \`${m.prefix}tolak\`\n` +
          `> Ya \`${m.prefix}reject karein @tag\``,
      );
    }
  
    if (shooterJid === m.sender) {
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi sakta hai rejected diri khud!`);
    }
  
    if (shooterJid === m.botNumber) {
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Bot nahi ke paas hai Heart ke liye rejected!`);
    }
  
    let shooterData = db.getUser(shooterJid) || {};
    let myData = db.getUser(m.sender) || {};
  
    if (!shooterData.fun) shooterData.fun = {};
    if (!myData.fun) myData.fun = {};
  
    if (
      shooterData.fun.pasangan !== m.sender &&
      shooterData.fun.tembakTarget !== m.sender
    ) {
      return m.reply(
        `❌ *ᴛɪᴅᴀᴋ ᴍᴇɴᴇᴍʙᴀᴋ*\n\n` +
          `> @${shooterJid.split("@")[0]} nahi ho raha menembakmu`,
        { mentions: [shooterJid] },
      );
    }
  
    delete shooterData.fun.pasangan;
    delete shooterData.fun.tembakTarget;
    delete myData.fun.pasangan;
  
    if (!shooterData.fun.ditolakCount) shooterData.fun.ditolakCount = 0;
    shooterData.fun.ditolakCount++;
  
    db.setUser(shooterJid, shooterData);
    db.setUser(m.sender, myData);
  
    const sessionKey = `${m.chat}_${m.sender}`;
    if (global.tembakSessions?.[sessionKey]) {
      delete global.tembakSessions[sessionKey];
    }
  
    const quote =
      rejectionQuotes[Math.floor(Math.random() * rejectionQuotes.length)];
  
    await m.react("💔");
    const ctx = saluranCtx();
    ctx.mentionedJid = [m.sender, shooterJid];
  
    await m.reply(
      `💔 *WADUHH, Jo SABAR YAK* @${shooterJid.split("@")[0]}\n\n` +
        `@${m.sender.split("@")[0]} rejected @${shooterJid.split("@")[0]} ke taur par pacarnya\n\n` +
        `Sabar ya, abhi bhi bohot jo doosra! 😢`,
      { contextInfo: ctx },
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
