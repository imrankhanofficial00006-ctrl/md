// cr: Abdul MD
// rpg/minecraftbattle — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/minecraftbattle.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "minecraftbattle",
  "command": [
    "minecraftbattle"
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
module.exports = __hm.plugin("rpg/minecraftbattle", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/minecraftbattle.js'
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  let { MessageType } = (await Promise.resolve().then(() => __hmNs(require("../../lib/baileys-compat.mjs")))).default
  
  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)]
  }
  
  const pluginConfig = {
    name: "minecraftbattle",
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
      // Inisialisasi database global
      global.db.data = global.db.data || {}
      global.db.data.users = global.db.data.users || {}
      global.db.data.monsters = global.db.data.monsters || [
        'Zombi', 'Creeper', 'Skeleton', 'Enderman',
        'Spider', 'Ghast', 'Blaze', 'Witch'
      ]
      global.db.data.items = global.db.data.items || [
        'Kayu', 'Stone', 'Iron', 'Gold',
        'Diamond', 'Netherite', 'Emerald', 'Redstone'
      ]
  
      let user = global.db.data.users[m.sender]
      if (!user) global.db.data.users[m.sender] = user = {}
  
      // Inisialisasi properti user agar abhi nahi maujood hai
      if (user.health == null) user.health = 100
      if (user.maxHealth == null) user.maxHealth = 100
      if (!Array.isArray(user.items)) user.items = []
      if (user.exp == null) user.exp = 0
      if (user.money == null) user.money = 0
  
      if (user.health <= 0) {
        return conn.reply(m.chat, '😓 Aap nahi rakhta hai Lives. Pulihkan pehle pehle bertarung.', m)
      }
  
      const selectedMonster = pickRandom(global.db.data.monsters)
      let monsterHealth = 50
      let monsterAttack = 10
      let round = 1
      let message = `🗡️ Aap bertemu ke sath *${selectedMonster}*!\n`
      message += `❤️ Health Aap: ${user.health}/${user.maxHealth}\n`
      message += `❤️ Health ${selectedMonster}: ${monsterHealth}\n\n`
  
      // Battle
      while (user.health > 0 && monsterHealth > 0 && round <= 10) {
        let userAttack = Math.floor(Math.random() * 20) + 1
        monsterHealth -= userAttack
  
        let damageToUser = monsterAttack
        user.health -= damageToUser
  
        message += `🏴‍☠️ *Round ${round}*:\n`
        message += `👤 Attack Aap: ${userAttack}\n`
        message += `👻 Attack ${selectedMonster}: ${damageToUser}\n`
        message += `❤️ Aap: ${Math.max(user.health, 0)}/${user.maxHealth}\n`
        message += `❤️ ${selectedMonster}: ${Math.max(monsterHealth, 0)}\n\n`
  
        if (monsterHealth <= 0) {
          let expReward = Math.floor(Math.random() * 100) + 50
          let moneyReward = Math.floor(Math.random() * 50) + 10
          user.exp += expReward
          user.money += moneyReward
          message += `🎉 *Victory!*\n💰 +${moneyReward} Paise\n🌟 +${expReward} Exp\n`
          break
        }
  
        if (user.health <= 0) {
          message += `😵 *Aap haar gaye!*\nPulihkan kesehatanmu pehle.\n`
          break
        }
  
        round++
      }
  
      if (round > 10) {
        message += `⚠️ Battle stopped baad 10 Round.\n`
      }
  
      await conn.reply(m.chat, message, m)
  
    } catch (e) {
      console.error(e)
      conn.reply(m.chat, '❌ Error aa gaya hai, thori der baad dobara try karein.', m)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
