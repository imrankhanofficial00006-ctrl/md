// cr: Abdul MD
// rpg/use — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/use.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "use",
  "command": [
    "use",
    "pake"
  ],
  "category": "rpg",
  "desc": "Use kar raha hai item consumable ya open kar raha hai crate",
  "usage": ".use <item>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/use", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/use.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "use",
    alias: ["pake", "makan", "open"],
    category: "rpg",
    description: "Use kar raha hai item consumable ya open kar raha hai crate",
    usage: ".use <item>",
    example: ".use potion",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    const args = m.args || [];
    const itemKey = args[0]?.toLowerCase();
  
    if (!itemKey) {
      return m.reply(
        `🎒 *ᴜsᴇ ɪᴛᴇᴍ*\n\n` +
        `*📋 *ᴜsᴀɢᴇ:*
  \n` +
        `> > \`.use <nama_item>\`\n` +
        `> > Check karein inventory: \`.inventory\`\n` +
        ``,
      );
    }
  
    user.inventory = user.inventory || {};
    user.rpg = user.rpg || {};
    user.rpg.health = user.rpg.health || 100;
    user.rpg.maxHealth = user.rpg.maxHealth || 100;
    user.rpg.mana = user.rpg.mana || 100;
    user.rpg.maxMana = user.rpg.maxMana || 100;
    user.rpg.stamina = user.rpg.stamina || 100;
    user.rpg.maxStamina = user.rpg.maxStamina || 100;
  
    const count = user.inventory[itemKey] || 0;
  
    if (count <= 0) {
      return m.reply(
        `❌ *ɪᴛᴇᴍ ᴛɪᴅᴀᴋ ᴀᴅᴀ*\n\n` +
        `> Aap nahi rakhta hai item *${itemKey}*!\n` +
        `> Check karein inventory: \`.inventory\``,
      );
    }
  
    let msg = "";
  
    switch (itemKey) {
      case "potion":
        if (user.rpg.health >= user.rpg.maxHealth) {
          return m.reply(`❤️ *ʜᴇᴀʟᴛʜ ᴘᴇɴᴜʜ*\n\n> Lives aap ho chuka bhara hua!`);
        }
        user.rpg.health = Math.min(user.rpg.health + 50, user.rpg.maxHealth);
        user.inventory[itemKey]--;
        msg = `🥤 *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap drinking *Health Potion*.\n> ❤️ Health abhi: ${user.rpg.health}/${user.rpg.maxHealth}`;
        break;
  
      case "mpotion":
        if (user.rpg.mana >= user.rpg.maxMana) {
          return m.reply(`💧 *ᴍᴀɴᴀ ᴘᴇɴᴜʜ*\n\n> Kahan aap ho chuka bhara hua!`);
        }
        user.rpg.mana = Math.min(user.rpg.mana + 50, user.rpg.maxMana);
        user.inventory[itemKey]--;
        msg = `🧪 *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap drinking *Kahan Potion*.\n> 💧 Kahan abhi: ${user.rpg.mana}/${user.rpg.maxMana}`;
        break;
  
      case "stamina":
        if (user.rpg.stamina >= user.rpg.maxStamina) {
          return m.reply(`⚡ *sᴛᴀᴍɪɴᴀ ᴘᴇɴᴜʜ*\n\n> Stamina aap ho chuka bhara hua!`);
        }
        user.rpg.stamina = Math.min(user.rpg.stamina + 20, user.rpg.maxStamina);
        user.inventory[itemKey]--;
        msg = `⚡ *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap drinking *Stamina Potion*.\n> ⚡ Stamina abhi: ${user.rpg.stamina}/${user.rpg.maxStamina}`;
        break;
  
      case "herb":
        if (user.rpg.health >= user.rpg.maxHealth) {
          return m.reply(`❤️ *ʜᴇᴀʟᴛʜ ᴘᴇɴᴜʜ*\n\n> Lives aap ho chuka bhara hua!`);
        }
        user.rpg.health = Math.min(user.rpg.health + 20, user.rpg.maxHealth);
        user.inventory[itemKey]--;
        msg = `🌿 *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap mengunyah *Herba*.\n> ❤️ Health abhi: ${user.rpg.health}/${user.rpg.maxHealth}`;
        break;
  
      case "leather":
        user.rpg.attack = (user.rpg.attack || 10) + 3;
        user.inventory[itemKey]--;
        msg = `👞 *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap use karta hai *Leather* ke taur par pelindung.\n> ⚔️ Attack badh gaya: +3 (abhi: ${user.rpg.attack})`;
        break;
  
      case "mysterybox": {
        user.inventory[itemKey]--;
        const rewards = [
          { type: "koin", min: 1000, max: 50000, icon: "💰" },
          { type: "exp", min: 500, max: 5000, icon: "✨" },
          { type: "potion", qty: [1, 3], icon: "🥤" },
          { type: "diamond", qty: [1, 2], icon: "💠" },
        ];
        const pick = rewards[Math.floor(Math.random() * rewards.length)];
        let rewardMsg = "";
        if (pick.type === "koin") {
          const amount =
            Math.floor(Math.random() * (pick.max - pick.min)) + pick.min;
          user.koin = (user.koin || 0) + amount;
          rewardMsg = `${pick.icon} Coins: +${amount.toLocaleString("id-ID")}`;
        } else if (pick.type === "exp") {
          const amount =
            Math.floor(Math.random() * (pick.max - pick.min)) + pick.min;
          db.updateExp(m.sender, amount);
          rewardMsg = `${pick.icon} EXP: +${amount.toLocaleString("id-ID")}`;
        } else {
          const qty =
            Math.floor(Math.random() * (pick.qty[1] - pick.qty[0] + 1)) +
            pick.qty[0];
          user.inventory[pick.type] = (user.inventory[pick.type] || 0) + qty;
          rewardMsg = `${pick.icon} ${pick.type}: +${qty}`;
        }
        msg = `📦 *ᴍʏsᴛᴇʀʏ ʙᴏx ᴅɪʙᴜᴋᴀ!*\n\n> Aap open kar raha hai Mystery Box...\n> ${rewardMsg}`;
        break;
      }
  
      case "bowlramen":
        if (user.rpg.health >= user.rpg.maxHealth) {
          return m.reply(`❤️ *ʜᴇᴀʟᴛʜ ᴘᴇɴᴜʜ*\n\n> Lives aap ho chuka bhara hua, zaroorat nahi eat ramen dobara!`);
        }
        user.rpg.health = Math.min(user.rpg.health + 40, user.rpg.maxHealth);
        user.inventory[itemKey]--;
        msg = `🍜 *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap eating semangkuk *Ramen Halka garam*.\n> ❤️ Health memulih: ${user.rpg.health}/${user.rpg.maxHealth}`;
        break;
  
      case "chakra":
        if (user.rpg.stamina >= user.rpg.maxStamina) {
          return m.reply(`⚡ *sᴛᴀᴍɪɴᴀ ᴘᴇɴᴜʜ*\n\n> Stamina/Chakra aap ho chuka bhara hua!`);
        }
        user.rpg.stamina = Math.min(user.rpg.stamina + 30, user.rpg.maxStamina);
        user.inventory[itemKey]--;
        msg = `🌀 *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap menyerap *Kepingan Chakra*.\n> ⚡ Stamina badh gaya: ${user.rpg.stamina}/${user.rpg.maxStamina}`;
        break;
  
      case "kunai":
      case "shuriken":
        user.rpg.attack = (user.rpg.attack || 10) + 2;
        user.inventory[itemKey]--;
        msg = `🗡️ *ɪᴛᴇᴍ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Aap melengkapi khud ke sath *${itemKey.toUpperCase()}*.\n> ⚔️ Attack badh gaya: +2 (abhi: ${user.rpg.attack})`;
        break;
  
      case "scroll": {
        user.inventory[itemKey]--;
        const scrollRewards = [
          { type: "koin", min: 2000, max: 10000, icon: "💰" },
          { type: "exp", min: 1000, max: 8000, icon: "✨" },
        ];
        const sPick = scrollRewards[Math.floor(Math.random() * scrollRewards.length)];
        let sRewardMsg = "";
        if (sPick.type === "koin") {
          const amount = Math.floor(Math.random() * (sPick.max - sPick.min)) + sPick.min;
          user.koin = (user.koin || 0) + amount;
          sRewardMsg = `${sPick.icon} Ryo (Coins): +${amount.toLocaleString("id-ID")}`;
        } else {
          const amount = Math.floor(Math.random() * (sPick.max - sPick.min)) + sPick.min;
          db.updateExp(m.sender, amount);
          sRewardMsg = `${sPick.icon} EXP Ninja: +${amount.toLocaleString("id-ID")}`;
        }
        msg = `📜 *sᴄʀᴏʟʟ ᴅɪʙᴀᴄᴀ!*\n\n> Aap open kar raha hai Gulungan Khufiya Ninja...\n> ${sRewardMsg}`;
        break;
      }
  
      case "common":
      case "uncommon":
      case "mythic":
      case "legendary":
        user.inventory[itemKey]--;
        const rewardMoney =
          Math.floor(Math.random() * (itemKey === "legendary" ? 100000 : 10000)) +
          1000;
        const rewardExp =
          Math.floor(Math.random() * (itemKey === "legendary" ? 5000 : 500)) +
          100;
  
        user.koin = (user.koin || 0) + rewardMoney;
        db.updateExp(m.sender, rewardExp);
  
        msg =
          `🎁 *ᴄʀᴀᴛᴇ ᴅɪʙᴜᴋᴀ*\n\n` +
          `> Aap open kar raha hai *${itemKey} Crate*!\n` +
          `> 💰 Paise: +Rp ${rewardMoney.toLocaleString("id-ID")}\n` +
          `> 🚄 Exp: +${rewardExp}`;
        break;
  
      default:
        return m.reply(
          `❌ *ɪᴛᴇᴍ ᴛɪᴅᴀᴋ ᴅᴀᴘᴀᴛ ᴅɪɢᴜɴᴀᴋᴀɴ*\n\n> Item *${itemKey}* nahi sakta hai istemal hota hai seedha.`,
        );
    }
  
    db.save();
    await m.reply(msg);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
