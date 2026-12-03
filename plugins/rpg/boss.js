// cr: Abdul MD
// rpg/boss — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/boss.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "boss",
  "command": [
    "boss",
    "raidboss",
    "bigboss"
  ],
  "category": "rpg",
  "desc": "Opponent boss ke liye Reward bada",
  "usage": ".boss",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 600,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/boss", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/boss.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "boss",
    alias: ["raidboss", "bigboss"],
    category: "rpg",
    description: "Opponent boss ke liye Reward bada",
    usage: ".boss",
    example: ".boss",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 600,
    energi: 3,
    isEnabled: true,
  };
  
  const BOSSES = [
    {
      name: "🐉 Elder Dragon",
      hp: 500,
      attack: 50,
      minLevel: 10,
      exp: 2000,
      gold: 5000,
      drops: ["dragonscale", "dragonbone"],
    },
    {
      name: "👹 Demon Lord",
      hp: 400,
      attack: 60,
      minLevel: 15,
      exp: 2500,
      gold: 7000,
      drops: ["demonsoul", "cursedgem"],
    },
    {
      name: "🧟 Undead King",
      hp: 350,
      attack: 45,
      minLevel: 8,
      exp: 1500,
      gold: 4000,
      drops: ["soulstone", "ancientbone"],
    },
    {
      name: "🦑 Kraken",
      hp: 600,
      attack: 40,
      minLevel: 12,
      exp: 2200,
      gold: 6000,
      drops: ["krakententacle", "seagem"],
    },
    {
      name: "🌋 Volcanic Titan",
      hp: 700,
      attack: 55,
      minLevel: 20,
      exp: 3000,
      gold: 10000,
      drops: ["titancore", "lavagem"],
    },
    {
      name: "❄️ Frost Queen",
      hp: 450,
      attack: 50,
      minLevel: 18,
      exp: 2800,
      gold: 8000,
      drops: ["frostheart", "icecrown"],
    },
    {
      name: "⚡ Thunder God",
      hp: 550,
      attack: 65,
      minLevel: 25,
      exp: 4000,
      gold: 15000,
      drops: ["thunderstone", "divinecore"],
    },
  ];
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};
  
    const userLevel = user.level || 1;
    const availableBosses = BOSSES.filter((b) => userLevel >= b.minLevel);
  
    if (availableBosses.length === 0) {
      const lowestBoss = BOSSES.reduce((a, b) => (a.minLevel < b.minLevel ? a : b));
      let txt = `Aduh bhai, level aap abhi bhi bohot low hai banayein ikutan Raid Boss! 😭\n\n`;
      txt += `Level aap abhi: *${userLevel}*\n`;
      txt += `Min level jo needed: *${lowestBoss.minLevel}*\n\n`;
      txt += `💡 _Tips: Hardworking-hardworking farming EXP se \`.dungeon\`, \`.fishing\`, ya \`.mining\` pehle chalein bhai!_`;
      return m.reply(txt);
    }
  
    const staminaCost = 50;
    user.rpg.stamina = user.rpg.stamina ?? 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`⚡ Yahh Stamina aap khatam bhai!\n\nZaroorat hai *${staminaCost} Stamina* ke liye melawan boss.\nStamina aap Remaining: *${user.rpg.stamina}*`);
    }
  
    user.rpg.stamina -= staminaCost;
  
    const boss = availableBosses[Math.floor(Math.random() * availableBosses.length)];
  
    await m.react("⚔️");
    let introTxt = `⚠️ *Warning DANGER!* ⚠️\n\n`;
    introTxt += `Aura kegelapan menyelimuti arena... *${boss.name}* ho chuka appeared mein hadapan aap!\n\n`;
    introTxt += `❤️ HP Boss: *${boss.hp} HP*\n`;
    introTxt += `⚔️ Power: *${boss.attack} ATK*\n\n`;
    introTxt += `_Siapkan senjatamu bhai! Battle started..._`;
    
    await m.reply(introTxt);
    await new Promise((r) => setTimeout(r, 2500));
  
    const userAttack = (user.rpg.attack || 10) + userLevel * 3;
    const userDefense = (user.rpg.defense || 5) + userLevel * 2;
    const userMaxHp = (user.rpg.health || 100) + userLevel * 5;
  
    let userHp = userMaxHp;
    let bossHp = boss.hp;
    let round = 0;
    let battleLog = [];
  
    while (userHp > 0 && bossHp > 0 && round < 15) {
      round++;
  
      const playerDmg = Math.max(10, userAttack + Math.floor(Math.random() * 20) - 5);
      const critChance = Math.random();
      const finalPlayerDmg = critChance > 0.9 ? playerDmg * 2 : playerDmg;
      bossHp -= finalPlayerDmg;
  
      if (critChance > 0.9) {
        battleLog.push(`💥 *CRITICAL HIT!!* Attack mematikanmu dakhil hon: *-${finalPlayerDmg} HP*`);
      } else {
        battleLog.push(`⚔️ Aap menebas boss: *-${finalPlayerDmg} HP*`);
      }
  
      if (bossHp <= 0) break;
  
      const bossDmg = Math.max(10, boss.attack - userDefense + Math.floor(Math.random() * 15));
      userHp -= bossDmg;
      battleLog.push(`👹 Boss mengamuk aur hitting mundur: *-${bossDmg} HP*`);
    }
  
    await m.reply(
      `⚔️ *Sengitnya Battle...*\n\n${battleLog
        .slice(-6)
        .map((l) => `> ${l}`)
        .join("\n")}`,
    );
    await new Promise((r) => setTimeout(r, 1500));
  
    const isWin = bossHp <= 0;
  
    let txt = ``;
  
    if (isWin) {
      const expReward = boss.exp + Math.floor(Math.random() * 500);
      const goldReward = boss.gold + Math.floor(Math.random() * 2000);
  
      user.koin = (user.koin || 0) + goldReward;
      await addExpWithLevelCheck(sock, m, db, user, expReward);
  
      const droppedItems = [];
      for (const drop of boss.drops) {
        if (Math.random() > 0.5) {
          const qty = Math.floor(Math.random() * 3) + 1;
          user.inventory[drop] = (user.inventory[drop] || 0) + qty;
          droppedItems.push(`${drop} (x${qty})`);
        }
      }
  
      txt = `🏆 *BOSS Kamyab DEFEATED!!* 🎉\n\n`;
      txt += `Wahh gila, aap kamyab numbangin monster raksasa *${boss.name}* kak!\n\n`;
      txt += `*🎁 Treasure Boss:*\n`;
      txt += `✨ EXP: *+${expReward.toLocaleString()}*\n`;
      txt += `💰 Coins Gold: *+Rp ${goldReward.toLocaleString()}*\n`;
      if (droppedItems.length > 0) {
        txt += `📦 Item Loot: *${droppedItems.join(", ")}*\n`;
      }
      txt += `\n> ❤️ Remaining HP Aap: *${Math.max(0, userHp)}/${userMaxHp}*`;
  
      await m.react("🏆");
    } else {
      const goldLoss = Math.floor((user.koin || 0) * 0.15);
      user.koin = Math.max(0, (user.koin || 0) - goldLoss);
      user.rpg.health = Math.max(1, (user.rpg.health || 100) - 50);
  
      txt = `💀 *YAH... Aap TERPURUK...* 💔\n\n`;
      txt += `Power *${boss.name}* pata chala abhi bhi bohot bada hai banayein aap bhai!\n\n`;
      txt += `*Penalti Defeat:*\n`;
      txt += `💸 Coins Fell: *-Rp ${goldLoss.toLocaleString()}*\n`;
      txt += `❤️ HP Kam ho gaya: *-50 HP*\n\n`;
      txt += `> 💡 _Tips: Koshish karein upgrade karein level aur fix karein senjatamu pehle nantangin wo dobara ya bhai!_`;
  
      await m.react("💀");
    }
  
    db.save();
    return m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
