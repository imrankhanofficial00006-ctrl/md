// cr: Abdul MD
// rpg/quest — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/quest.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "quest",
  "command": [
    "misi",
    "mission",
    "bounty"
  ],
  "category": "rpg",
  "desc": "Lein quest Daily ke liye reward bonus",
  "usage": ".quest",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/quest", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/quest.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "quest",
    alias: ["misi", "mission", "bounty"],
    category: "rpg",
    description: "Lein quest Daily ke liye reward bonus",
    usage: ".quest",
    example: ".quest",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };
  
  const QUESTS = [
    {
      id: "mining5",
      name: "Penambang Pemula",
      desc: "Mining 5 kali",
      target: 5,
      reward: { money: 10000, exp: 1000 },
    },
    {
      id: "fishing5",
      name: "Pemancing Handal",
      desc: "Fishing 5 kali",
      target: 5,
      reward: { money: 8000, exp: 800 },
    },
    {
      id: "adventure3",
      name: "Petualang Sejati",
      desc: "Adventure 3 kali",
      target: 3,
      reward: { money: 15000, exp: 1500 },
    },
    {
      id: "work10",
      name: "Pekerja Keras",
      desc: "Work 10 kali",
      target: 10,
      reward: { money: 20000, exp: 2000 },
    },
    {
      id: "hunt5",
      name: "Pemburu Ulung",
      desc: "Hunt 5 kali",
      target: 5,
      reward: { money: 12000, exp: 1200 },
    },
  ];
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    if (!user.quest) user.quest = {};
  
    const args = m.args || [];
    const sub = args[0]?.toLowerCase();
  
    if (sub === "claim") {
      const questId = args[1];
      if (!questId || !user.quest[questId]) {
        return m.reply(`Hmm.. Mission wo nahi maujood hai mein list aap bhai! 📜❌`);
      }
  
      const quest = QUESTS.find((q) => q.id === questId);
      if (!quest) {
        return m.reply(`ID misinya ghalat bhai! Check karein dobara Board bounty ya! 🔍`);
      }
  
      if (user.quest[questId].progress < quest.target) {
        return m.reply(`Mission ye abhi nahi khatam bhai!\nProgress aap: *${user.quest[questId].progress}/${quest.target}* 🏃‍♂️💦`);
      }
  
      if (user.quest[questId].claimed) {
        return m.reply(`Reward Mission ye ho chuka aap lein bhai! 😒`);
      }
  
      user.koin = (user.koin || 0) + quest.reward.money;
      db.updateExp(m.sender, quest.reward.exp);
      user.quest[questId].claimed = true;
  
      db.save();
      let txt = `💰 *MISSION Khatam!!* 💰\n\n`;
      txt += `Aap kamyab nyelesaiin Mission *${quest.name}*!\n`;
      txt += `Ye Reward banayein aap bhai:\n`;
      txt += `💵 Paise Mission: *+Rp ${quest.reward.money.toLocaleString("id-ID")}*\n`;
      txt += `📈 EXP Bonus: *+${quest.reward.exp}*\n\n`;
      txt += `> _"Work accha bhai!" - Resepsionis Guild_ 👩‍💼`;
      return m.reply(txt);
    }
  
    if (sub === "take") {
      const questId = args[1];
      const quest = QUESTS.find((q) => q.id === questId);
      if (!quest) {
        return m.reply(`Mission nahi mila! Dekhein list lengkapnya mein \`.quest\``);
      }
  
      if (user.quest[questId]) {
        return m.reply(`Aap ho chuka ngambil Mission ye bhai! Kerjain pehle chalein! ⚔️`);
      }
  
      user.quest[questId] = { progress: 0, claimed: false, takenAt: Date.now() };
      db.save();
  
      let txt = `📜 *MISSION TAKEN!* 📜\n\n`;
      txt += `Aap fetch kar raha hai ek Paper Mission se Board Bounty! 📜✨\n`;
      txt += `🎯 Target: *${quest.name}* (${quest.desc})\n`;
      txt += `🎁 Reward: *Rp ${quest.reward.money.toLocaleString("id-ID")}* & *${quest.reward.exp} EXP*\n\n`;
      txt += `> _"Umeed hai kamyab mein Journey ya bhai!"_ 💖`;
      return m.reply(txt);
    }
  
    let txt = `📌 *BOARD BOUNTY (DAILY QUEST)* 📌\n\n`;
    txt += `Complete karein Daily Task ye banayein sakta hai Reward bonus chalein bhai!\n\n`;
  
    for (const quest of QUESTS) {
      const userQuest = user.quest[quest.id];
      let status = "📜 Available";
      if (userQuest) {
        if (userQuest.claimed) {
          status = "✅ Complete";
        } else if (userQuest.progress >= quest.target) {
          status = "🎁 Ready Claim";
        } else {
          status = `🏃 Ho raha Dikerjakan (${userQuest.progress}/${quest.target})`;
        }
      }
  
      txt += `🎯 *${quest.name}*\n`;
      txt += ` ├ Task: ${quest.desc}\n`;
      txt += `   ├ Reward: Rp ${quest.reward.money.toLocaleString("id-ID")} & ${quest.reward.exp} EXP\n`;
      txt += `   ├ Status: *${status}*\n`;
      txt += ` └ Lein: \`${m.prefix}quest take ${quest.id}\`\n\n`;
    }
  
    txt += `> 💡 Agar Mission ho chuka khatam, type karein: \`.quest claim <id_misi>\``;
  
    await m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
