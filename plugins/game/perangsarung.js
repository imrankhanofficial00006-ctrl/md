// cr: Abdul MD
// game/perangsarung — ek file: metadata + code feature (gabungan se engine7/plugins/game/perangsarung.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "perangsarung",
  "command": [
    "perangsarung"
  ],
  "category": "game",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/perangsarung", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/perangsarung.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "perangsarung",
    alias: [],
    category: "game",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      const conn = sock;
    if (!m.mentionedJid[0]) return conn.reply(m.chat, `Tag 1 shakhs ke liye menantangnya playing War Glove!`, m)
  
    let target = m.mentionedJid[0]
    let player1 = { jid: m.sender, name: conn.getName(m.sender) }
    let player2 = { jid: target, name: conn.getName(target) }
  
    let players = [player1, player2]
  
    let intro = `⚔️ *WAR GLOVE STARTED!!*\n\n${player1.name} vs ${player2.name}\n\nKaun hai jo hoga jeet gaye?\n\n*Load ho raha hai...*`
    await conn.reply(m.chat, intro, m, { mentions: [player1.jid, player2.jid] })
  
   
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))
  
    await conn.sendPresenceUpdate('composing', m.chat)
    await delay(3000)
    await conn.reply(m.chat, `💥 Keduanya shuru karein playing Glove ke sath gaya ninja!`, m)
  
    await conn.sendPresenceUpdate('composing', m.chat)
    await delay(3000)
    await conn.reply(m.chat, `⚡ Sunayi de raha hai awaz *"Plakkk!"* mein Air...`, m)
  
    await conn.sendPresenceUpdate('composing', m.chat)
    await delay(2500)
  
    let winner = players[Math.floor(Math.random() * players.length)]
    let loser = players.find(p => p.jid !== winner.jid)
  
    await conn.reply(m.chat, `☠️ ${loser.name} tumbang terkena Glove karpet masjid`, m)
    await delay(2000)
    await conn.reply(m.chat, `🏆 *Pemenangnya hai:* ${winner.name.toUpperCase()}!`, m)
  }
  
  handler.register = true
  
  /*
  SCRIPT BY © VYNAA VALERIE 
  Modifikasi: By ZenzXD
  */
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
