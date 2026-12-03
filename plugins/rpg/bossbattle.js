// cr: Abdul MD
// rpg/bossbattle — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/bossbattle.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "bossbattle",
  "command": [
    "bossbattle"
  ],
  "category": "rpg",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/bossbattle", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bossbattle.js'
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  let { MessageType } = (await Promise.resolve().then(() => __hmNs(require("../../lib/baileys-compat.mjs")))).default
  
  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)]
  }
  
  const pluginConfig = {
    name: "bossbattle",
    alias: [],
    category: "rpg",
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
  
  async function handler(m, { sock }) {
      const conn = sock;
    try {
      global.db.data.monsters = global.db.data.monsters || ['Wither', 'Ender Dragon', 'Warden', 'Giant']
  
      let user = global.db.data.users[m.sender]
      if (!user) user = global.db.data.users[m.sender] = {}
  
      user.health = user.health || 100
      user.maxHealth = user.maxHealth || 100
      user.exp = user.exp || 0
      user.money = user.money || 0
  
      if (user.health <= 0) {
        return conn.reply(m.chat, '😓 Aap nahi ke paas hai Lives, use karein *.heal* pehle!', m)
      }
  
      const boss = pickRandom(global.db.data.monsters)
      let bossHealth = 150
      let bossAttack = 20
      let round = 1
      let message = `👹 *Boss Battle: ${boss}*\n❤️ Aap: ${user.health}/${user.maxHealth}\n❤️ ${boss}: ${bossHealth}\n\n`
  
      while (user.health > 0 && bossHealth > 0 && round <= 15) {
        let userAttack = Math.floor(Math.random() * 30) + 10
        bossHealth -= userAttack
  
        let damageToUser = bossAttack
        user.health -= damageToUser
  
        message += `🌀 *Round ${round}*\n⚔️ Seranganmu: ${userAttack}\n🔥 Attack Boss: ${damageToUser}\n❤️ Aap: ${Math.max(user.health, 0)}\n❤️ Boss: ${Math.max(bossHealth, 0)}\n\n`
  
        if (bossHealth <= 0) {
          let exp = Math.floor(Math.random() * 200) + 100
          let money = Math.floor(Math.random() * 100) + 50
          user.exp += exp
          user.money += money
  
          message += `🎉 *Victory!*\n🌟 +${exp} Exp\n💰 +${money} Paise\n`
          break
        }
  
        if (user.health <= 0) {
          message += `😵 Aap haar gaye! Istemal karein *.heal* ke liye nyembuhin diri.`
          break
        }
  
        round++
      }
  
      conn.reply(m.chat, message, m)
    } catch (e) {
      console.error(e)
      conn.reply(m.chat, '❌ Error Occurred waqt boss battle.', m)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
