// cr: Abdul MD
// rpg/expedition — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/expedition.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "expedition",
  "command": [
    "expedition",
    "ekspedisi",
    "exp"
  ],
  "category": "rpg",
  "desc": "bhejein Expedition automatic ke liye item",
  "usage": ".expedition <start/claim/status>",
  "owner": false,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/expedition", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/expedition.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "expedition",
    alias: ["ekspedisi", "exp", "explore"],
    category: "rpg",
    description: "Bhejein Expedition automatic ke liye item",
    usage: ".expedition <start/claim/status>",
    example: ".expedition start forest",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  const EXPEDITIONS = {
    forest: { name: "🌲 Hutan Laba-laba", duration: 1800000, rewards: ["wood", "herb", "mushroom"], exp: 100, minLevel: 1 },
    cave: { name: "🏔️ Gua Kelelawar", duration: 3600000, rewards: ["iron", "gold", "gem"], exp: 200, minLevel: 5 },
    volcano: { name: "🌋 Gunung Naga", duration: 7200000, rewards: ["lava", "dragonscale", "titancore"], exp: 400, minLevel: 15 },
    ocean: { name: "🌊 Samudra Kraken", duration: 5400000, rewards: ["fish", "pearl", "seagem"], exp: 300, minLevel: 10 },
    ruins: { name: "🏛️ Reruntuhan Kuno", duration: 10800000, rewards: ["ancientcoin", "relic", "mysterybox"], exp: 600, minLevel: 20 },
  };
  
  function formatTime(ms) {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
    if (!user.rpg) user.rpg = {};
    if (!user.rpg.expeditions) user.rpg.expeditions = [];
  
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const expType = args[1]?.toLowerCase();
  
    const maxExpeditions = Math.min(5, 1 + Math.floor((user.level || 1) / 10));
  
    if (!action || !["start", "claim", "status", "list"].includes(action)) {
      let txt = `🗺️ *MARKAS EXPEDITION* 🗺️\n\n`;
      txt += `Bhejein rombongan Expedition banayein search karein Item-Item langka selagi aap rest bhai!\n\n`;
      txt += `*List Command:*\n`;
      txt += `📜 \`${m.prefix}expedition list\` (Check karein Area)\n`;
      txt += `🚀 \`${m.prefix}expedition start <area>\` (Shuru karein Expedition)\n`;
      txt += `⏳ \`${m.prefix}expedition status\` (Check karein Timer)\n`;
      txt += `💰 \`${m.prefix}expedition claim\` (Withdraw karein Nateeja)\n\n`;
      txt += `📊 Capacity Expedition Aap: *${user.rpg.expeditions.length}/${maxExpeditions} Rombongan*`;
      return m.reply(txt);
    }
  
    if (action === "list") {
      let txt = `📜 *MAP EKSPLORASI WORLD* 📜\n\n`;
  
      for (const [key, exp] of Object.entries(EXPEDITIONS)) {
        const canGo = (user.level || 1) >= exp.minLevel;
        txt += `📍 ${exp.name} ${canGo ? "🔓" : "🔒"}\n`;
        txt += `   ├ ⏳ Waqt: ${formatTime(exp.duration)}\n`;
        txt += `   ├ 🎁 Potensi Loot: ${exp.rewards.join(", ")}\n`;
        txt += `   ├ 📈 EXP: ${exp.exp} (Min Lv. ${exp.minLevel})\n`;
        txt += ` └ 🚀 Code Area: \`${key}\`\n\n`;
      }
      return m.reply(txt);
    }
  
    if (action === "start") {
      if (user.rpg.expeditions.length >= maxExpeditions) {
        return m.reply(`Duh bhai, capacity Expedition aap ho chuka full! (${user.rpg.expeditions.length}/${maxExpeditions})\nWait karein rombongan jo doosra back pehle ya!`);
      }
  
      if (!expType) {
        return m.reply(`Chunein area Destination ekspedisinya bhai!\nMisaal: \`${m.prefix}expedition start forest\``);
      }
  
      const exp = EXPEDITIONS[expType];
      if (!exp) {
        return m.reply(`Sorry bhai, area *${expType}* nahi maujood hai mein Map!`);
      }
  
      if ((user.level || 1) < exp.minLevel) {
        return m.reply(`Aduh bhai, level aap abhi bhi kam ye. Zaroorat hai *Level ${exp.minLevel}* banayein Expedition wahan!`);
      }
  
      user.rpg.expeditions.push({
        type: expType,
        startedAt: Date.now(),
        duration: exp.duration,
      });
      db.save();
  
      let txt = `🚀 *EXPEDITION DIBERANGKATKAN!* 🚀\n\n`;
      txt += `Rombongan Expedition aap ho chuka berangkat ki taraf Destination!\n`;
      txt += `📍 Destination: *${exp.name}*\n`;
      txt += `⏱️ Estimasi Waqt: *${formatTime(exp.duration)}*\n\n`;
      txt += `> Meherbani kar ke chill pehle bhai, baad mein lein hasilnya istemal karein command \`${m.prefix}expedition claim\`!`;
  
      return m.reply(txt);
    }
  
    if (action === "status") {
      if (user.rpg.expeditions.length === 0) {
        return m.reply(`Abhi nahi maujood hai Expedition jo Road ye bhai. Bhejein abhi chalein! 🏕️`);
      }
  
      let txt = `⏳ *RADAR EXPEDITION* ⏳\n\n`;
  
      for (let i = 0; i < user.rpg.expeditions.length; i++) {
        const exp = user.rpg.expeditions[i];
        const expInfo = EXPEDITIONS[exp.type];
        const elapsed = Date.now() - exp.startedAt;
        const remaining = Math.max(0, exp.duration - elapsed);
        const done = remaining <= 0;
  
        txt += `🗺️ *Rombongan ${i + 1}* -> ${expInfo.name}\n`;
        txt += `   └ Status: ${done ? "✅ COMPLETE! (Ready Claim)" : `🕒 Remaining ${formatTime(remaining)}`}\n\n`;
      }
      return m.reply(txt);
    }
  
    if (action === "claim") {
      const completedExps = user.rpg.expeditions.filter((e) => {
        return Date.now() - e.startedAt >= e.duration;
      });
  
      if (completedExps.length === 0) {
        return m.reply(`Abhi nahi maujood hai Expedition jo khatam bhai! Check karein pehle istemal karein \`${m.prefix}expedition status\` ya!`);
      }
  
      let totalExp = 0;
      let allRewards = [];
  
      for (const exp of completedExps) {
        const expInfo = EXPEDITIONS[exp.type];
        totalExp += expInfo.exp;
  
        for (const rewardItem of expInfo.rewards) {
          if (Math.random() > 0.4) {
            const qty = Math.floor(Math.random() * 5) + 1;
            user.inventory[rewardItem] = (user.inventory[rewardItem] || 0) + qty;
            allRewards.push(`${rewardItem} x${qty}`);
          }
        }
      }
  
      user.rpg.expeditions = user.rpg.expeditions.filter((e) => {
        return Date.now() - e.startedAt < e.duration;
      });
  
      await addExpWithLevelCheck(sock, m, db, user, totalExp);
      db.save();
  
      await m.react("✅");
  
      let txt = `🎉 *EXPEDITION Khatam!* 🎉\n\n`;
      txt += `Rombongan wapis aur le kar ja raha hai nateeja se *${completedExps.length} ekspedisi*!\n\n`;
      txt += `*🎁 Nateeja Talash:*\n`;
      txt += `✨ EXP: *+${totalExp}*\n`;
      if (allRewards.length > 0) {
        txt += `📦 Items:\n`;
        for (const r of allRewards) {
          txt += `  • ${r}\n`;
        }
      } else {
        txt += `📦 Items: *Aduh pyaara bohot, baar ye nahi mila kuch bhi...* 😭\n`;
      }
  
      return m.reply(txt);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
