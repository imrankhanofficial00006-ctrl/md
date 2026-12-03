// cr: Abdul MD
// fun/accept — ek file: metadata + code feature (gabungan se engine3/plugins/fun/accept.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "accept",
  "command": [
    "accept",
    "yes"
  ],
  "category": "fun",
  "desc": "Received tembakan se koi shakhs",
  "usage": ".terima @tag",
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
module.exports = __hm.plugin("fun/terima", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/terima.js'
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const timeHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-time.js"));
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "terima",
    alias: ["accept", "yes"],
    category: "fun",
    description: "Received tembakan se koi shakhs",
    usage: ".terima @tag",
    example: ".terima @628xxx",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const celebrationQuotes = [
    "Semoga langgeng sampai ke pelaminan! 💍",
    "Se Dost toh pyaar, indahnya! 💕",
    "Love is in the air! 💖",
    "Couple goals detected! 💑",
    "Bhoolna mat invite pas Marriage ya! 💒",
    "Mubarak menempuh Alive berduaan! 🥰",
    "Chemistry- strong bohot! 🔥",
    "Match made in heaven! ✨",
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
          `> Paigham ko reply karein tembakan + \`${m.prefix}terima\`\n` +
          `> Ya \`${m.prefix}accept @tag\``,
      );
    }
  
    if (shooterJid === m.sender) {
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi sakta hai received diri khud!`);
    }
  
    if (shooterJid === m.botNumber) {
      return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Bot nahi sakta hai Dating!`);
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
  
    shooterData.fun.pasangan = m.sender;
    shooterData.fun.jadiPacar = Date.now();
    delete shooterData.fun.tembakTarget;
    myData.fun.pasangan = shooterJid;
    myData.fun.jadiPacar = Date.now();
  
    if (!shooterData.fun.terimaCount) shooterData.fun.terimaCount = 0;
    shooterData.fun.terimaCount++;
  
    db.setUser(shooterJid, shooterData);
    db.setUser(m.sender, myData);
  
    const sessionKey = `${m.chat}_${m.sender}`;
    if (global.tembakSessions?.[sessionKey]) {
      delete global.tembakSessions[sessionKey];
    }
  
    const quote =
      celebrationQuotes[Math.floor(Math.random() * celebrationQuotes.length)];
    const dateStr = timeHelper.formatFull("dddd, DD MMMM YYYY");
  
    await m.react("💕");
    const ctx = saluranCtx();
    ctx.mentionedJid = [m.sender, shooterJid];
  
    await m.reply(
      `💕 *WIDIHHHH, CIE CIE RECEIVED* @${shooterJid.split("@")[0]}\n\n` +
        `@${m.sender.split("@")[0]} aur @${shooterJid.split("@")[0]} Official Dating\n\n` +
        `Umeed hai langgeng aur khush 💍`,
      { contextInfo: ctx },
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
