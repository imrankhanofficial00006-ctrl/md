// cr: Abdul MD
// game/dungeon — ek file: metadata + code feature (gabungan se engine3/plugins/game/dungeon.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "dungeon",
  "command": [
    "dg",
    "explore"
  ],
  "category": "game",
  "desc": "Jelajahi dungeon aur Opponent monster taur par interaktif",
  "usage": ".dungeon",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/dungeon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dungeon.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "dungeon",
      alias: ["dg", "explore", "labirin"],
      category: "game",
      description: "Jelajahi dungeon aur Opponent monster taur par interaktif",
      usage: ".dungeon",
      example: ".dungeon",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true,
  };
  
  const DUNGEONS = [
      {
          id: 1,
          name: "🌲 Hutan Gelap",
          levelReq: 1,
          monsters: [
              "Goblin Liar",
              "Slime Raksasa",
              "Wolf Night",
              "Bandit Forest",
          ],
          minReward: 100,
          maxReward: 300,
          dropChance: 40,
      },
      {
          id: 2,
          name: "🍄 Rawa Beracun",
          levelReq: 5,
          monsters: [
              "Kodok Mutan",
              "Tree Walking",
              "Spider Poison",
              "Viper Swamp",
          ],
          minReward: 250,
          maxReward: 500,
          dropChance: 45,
      },
      {
          id: 3,
          name: "🏰 Kastil Tua",
          levelReq: 10,
          monsters: [
              "Prajurit Tengkorak",
              "Zombie Kelaparan",
              "Ghost Penasaran",
              "Gargoyle Stone",
          ],
          minReward: 400,
          maxReward: 800,
          dropChance: 50,
      },
      {
          id: 4,
          name: "🏜️ Padang Pasir Kematian",
          levelReq: 15,
          monsters: [
              "Kalajengking Raksasa",
              "Mummy Bangkit",
              "Worm Desert",
              "Jin Evil",
          ],
          minReward: 600,
          maxReward: 1200,
          dropChance: 55,
      },
      {
          id: 5,
          name: "🌋 Gunung Api",
          levelReq: 20,
          monsters: ["Elemental Api", "Golem Magma", "Dragon Chota", "Hellhound"],
          minReward: 900,
          maxReward: 1700,
          dropChance: 60,
      },
      {
          id: 6,
          name: "🧊 Gua Es Abadi",
          levelReq: 25,
          monsters: ["Golem Es", "Raksasa Frost", "Yeti Ganas", "Serigala Salju"],
          minReward: 1300,
          maxReward: 2400,
          dropChance: 65,
      },
      {
          id: 7,
          name: "☁️ Reruntuhan Langit",
          levelReq: 30,
          monsters: ["Harpy Petir", "Griffin Liar", "Valkyrie Fall", "Golem Angin"],
          minReward: 1800,
          maxReward: 3300,
          dropChance: 70,
      },
      {
          id: 8,
          name: "🌊 Lautan Bayangan",
          levelReq: 35,
          monsters: ["Kraken Bayi", "Siren Pemikat", "Shark Ghost", "Leviathan Merah"],
          minReward: 2500,
          maxReward: 4500,
          dropChance: 75,
      },
      {
          id: 9,
          name: "🕳️ Jurang Ketiadaan",
          levelReq: 40,
          monsters: ["Malaikat Kematian", "Void Walker", "Shadow Fiend", "Behemoth"],
          minReward: 3500,
          maxReward: 6000,
          dropChance: 80,
      },
      {
          id: 10,
          name: "👹 Neraka Terdalam",
          levelReq: 50,
          monsters: ["Iblis Merah", "Succubus OFF kar raha hai", "Cerberus", "Raja Iblis"],
          minReward: 5000,
          maxReward: 10000,
          dropChance: 90,
      },
  ];
  
  const LOOT_TABLE = [
      { item: "iron", chance: 40, qty: [1, 5], icon: "⛏️" },
      { item: "gold", chance: 20, qty: [1, 3], icon: "🪙" },
      { item: "diamond", chance: 5, qty: [1, 2], icon: "💎" },
      { item: "potion", chance: 30, qty: [1, 3], icon: "🧪" },
      { item: "herb", chance: 25, qty: [2, 6], icon: "🌿" },
      { item: "leather", chance: 35, qty: [2, 5], icon: "👞" },
      { item: "mysterybox", chance: 3, qty: [1, 1], icon: "📦" },
  ];
  
  async function handler(m, { sock }) {
      try {
          const db = getDatabase();
          const user = db.getUser(m.sender);
  
          if (!user.rpg) user.rpg = {};
          if (!user.rpg.attack) user.rpg.attack = 10;
          if (!user.rpg.health) user.rpg.health = 100;
          if (!user.rpg.maxHealth) user.rpg.maxHealth = 100;
          if (!user.rpg.stamina) user.rpg.stamina = 100;
          if (!user.rpg.maxStamina) user.rpg.maxStamina = 100;
          if (!user.inventory) user.inventory = {};
  
          const session = user.rpg.dungeon_session || null;
          const userLevel = user.level || 1;
  
          if (session) {
              const SESSION_TIMEOUT = 5 * 60 * 1000;
              if (Date.now() - session.time > SESSION_TIMEOUT) {
                  delete user.rpg.dungeon_session;
                  db.save();
              } else {
                  return m.reply(
                      `⚔️ *SESSION DUNGEON Abhi bhi On*\n\n` +
                      `Aap ho raha maujood hai mein pertengahan eksplorasi!\n` +
                      `> Reply karein chat aakhri bot ke liye cancel kar raha hai (type karein \`cancel\`) ya continue kar raha hai Action (type karein \`Attack\` / \`run\`).`,
                  );
              }
          }
  
          const available = DUNGEONS.filter((d) => userLevel >= d.levelReq);
          if (available.length === 0) {
              return m.reply(
                  `❌ *LEVEL BOHOT LOW HAI*\n\n> Level aap waqt ye hai *${userLevel}*. Aap zaroorat hai Min level *1* ke liye memasuki dungeon sab se asaan.`,
              );
          }
  
          user.rpg.dungeon_session = {
              stage: "lobi",
              time: Date.now(),
          };
          db.save();
  
          let txt = `🏰 *LOBI DUNGEON*\n\n`;
          txt += `📊 *Aadad-o-shumar Aap:*\n`;
          txt += `> Level: *${userLevel}*\n`;
          txt += `> Stamina: *${user.rpg.stamina ?? 100}/100*\n\n`;
          txt += `Chunein Location jo chahte hain aap jelajahi:\n\n`;
  
          for (const d of DUNGEONS) {
              if (userLevel >= d.levelReq) {
                  txt += `🔓 *${d.id}.* ${d.name} (Lv ${d.levelReq}+)\n`;
              } else {
                  txt += `> 🔒 *${d.id}.* ${d.name} (Zaroorat hai Lv ${d.levelReq})\n`;
              }
          }
          txt += `\n> 💡 Paigham ko reply karein ye ke sath *number* Location jo 🔓 (misaal: \`1\`) ya type karein \`cancel\` ke liye bahir niklein.`;
  
          return m.reply(txt);
      } catch (error) {
          console.error(error);
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function dungeonAnswerHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
  
      const db = getDatabase();
      const user = db.getUser(m.sender);
  
      if (!user || !user.rpg || !user.rpg.dungeon_session) return false;
  
      const session = user.rpg.dungeon_session;
      const SESSION_TIMEOUT = 5 * 60 * 1000;
      if (Date.now() - session.time > SESSION_TIMEOUT) {
          delete user.rpg.dungeon_session;
          db.save();
          await m.reply(
              `⏰ *SESSION DUNGEON EXPIRED*\n\n> Session dungeon aap ho chuka hangus kyunke nahi on dauran 5 minute.`,
          );
          return true;
      }
  
      const text = m.body.trim().toLowerCase();
      const userLevel = user.level || 1;
  
      if (text === "batal" || text === "cancel" || text === "keluar") {
          delete user.rpg.dungeon_session;
          db.save();
          await m.reply(`🚪 Aap kamyab bahir niklein se Lobi Dungeon ke sath Mubarak.`);
          return true;
      }
  
      if (session.stage === "lobi") {
          const choiceId = parseInt(text);
          if (isNaN(choiceId)) return false;
  
          const dungeon = DUNGEONS.find((d) => d.id === choiceId);
  
          if (!dungeon) {
              await m.reply(
                  `❌ *OPTIONS Nahi VALID*\n\n> Dungeon number ${choiceId} nahi mila.`,
              );
              return true;
          }
  
          if (userLevel < dungeon.levelReq) {
              await m.reply(
                  `🔒 *DUNGEON LOCKED*\n\n> Level aap (*Lv ${userLevel}*) abhi nahi sirf ke liye memasuki *${dungeon.name}*.\n> Aap zaroorat hai Min *Lv ${dungeon.levelReq}*.`,
              );
              return true;
          }
  
          const staminaCost = 30;
          user.rpg.stamina = user.rpg.stamina ?? 100;
  
          if (user.rpg.stamina < staminaCost) {
              await m.reply(
                  `⚡ *STAMINA Nahi SIRF*\n\n` +
                  `Aap zaroorat hai kam az kam *${staminaCost} Stamina* ke liye dakhil hon.\n` +
                  `Remaining Stamina aap waqt ye sirf *${user.rpg.stamina}*.\n\n` +
                  `> 💡 *Tips:* Istemal karein command \`.rest\` ya cancel karein pehle (type karein \`cancel\`).`,
              );
              return true;
          }
  
          user.rpg.stamina -= staminaCost;
          const monster =
              dungeon.monsters[Math.floor(Math.random() * dungeon.monsters.length)];
          const monsterPower = dungeon.levelReq * 10 + Math.floor(Math.random() * 30);
  
          user.rpg.dungeon_session = {
              stage: "encounter",
              dungeonId: dungeon.id,
              dungeonName: dungeon.name,
              levelReq: dungeon.levelReq,
              monster: monster,
              monsterPower: monsterPower,
              maxReward: dungeon.maxReward,
              minReward: dungeon.minReward,
              dropChance: dungeon.dropChance,
              time: Date.now(),
          };
  
          db.save();
  
          await m.react("🚪");
          let txt = `🚪 *MEMASUKI DUNGEON*\n\n`;
          txt += `Aap melangkah perlahan ke mein *${dungeon.name}*...\n`;
          txt += `> ⚡ Stamina kam ho gaya *${staminaCost}*\n\n`;
          txt += `Achanak, ek *👹 ${monster}* appeared se kegelapan aur menghadang jalanmu!\n\n`;
          txt += `*⚔️ KYA Jo Chahte hain Aap KAREIN?*\n`;
          txt += `> Paigham ko reply karein ye ke sath \`Attack\` ke liye melawan\n`;
          txt += `> Paigham ko reply karein ye ke sath \`run\` ke liye blur (berisiko)`;
  
          await m.reply(txt);
          return true;
      }
  
      if (session.stage === "encounter") {
          if (text === "serang" || text === "attack" || text === "lawan") {
              const userPower =
                  (user.rpg.attack || 10) +
                  userLevel * 4 +
                  Math.floor(Math.random() * 20);
              const isWin = userPower >= session.monsterPower || Math.random() > 0.4;
  
              let reportText = "";
  
              if (isWin) {
                  const expReward =
                      150 * (session.levelReq / 2) + Math.floor(Math.random() * 200);
                  const goldReward =
                      Math.floor(Math.random() * (session.maxReward - session.minReward)) +
                      session.minReward;
  
                  const droppedItems = [];
                  for (const loot of LOOT_TABLE) {
                      if (Math.random() * 100 < loot.chance * (session.dropChance / 50)) {
                          const qty =
                              Math.floor(Math.random() * (loot.qty[1] - loot.qty[0] + 1)) +
                              loot.qty[0];
                          user.inventory[loot.item] = (user.inventory[loot.item] || 0) + qty;
                          droppedItems.push(`${loot.icon} ${loot.item} (x${qty})`);
                      }
                  }
  
                  user.koin = (user.koin || 0) + goldReward;
                  await addExpWithLevelCheck(sock, m, db, user, expReward);
  
                  reportText += `🎉 *VICTORY GEMILANG!*\n\n`;
                  reportText += `Ke sath attack OFF kar raha hai, aap kamyab menebas *${session.monster}*!\n\n`;
                  reportText += `*🎁 REWARD Jo MILA:*\n`;
                  reportText += `> ✨ EXP: *+${Math.floor(expReward)}*\n`;
                  reportText += `> 💰 Coins: *+${goldReward.toLocaleString()}*\n`;
  
                  if (droppedItems.length > 0) {
                      reportText += `\n*📦 ITEM JARAHAN (LOOT):*\n`;
                      reportText += `> ${droppedItems.join("\n> ")}\n`;
                  }
  
                  await m.react("🏆");
              } else {
                  const goldLoss = Math.floor((user.koin || 0) * 0.15);
                  user.koin = Math.max(0, (user.koin || 0) - goldLoss);
                  user.rpg.health = Math.max(1, (user.rpg.health || 100) - 40);
  
                  reportText += `💀 *DEFEAT TRAGIS!*\n\n`;
                  reportText += `Kekuatanmu abhi nahi sebanding! *${session.monster}* hitting mundur khud ke sath telak.\n`;
                  reportText += `Aap kamyab merangkak bahir niklein ke sath Body bhara hua wound.\n\n`;
                  reportText += `*💔 LOSS:*\n`;
                  reportText += `> 💸 Paise fall: *-${goldLoss.toLocaleString()} Koin*\n`;
                  reportText += `> ❤️ HP kam ho gaya: *-40 HP*\n\n`;
                  reportText += `> 💡 *Tips:* Naikan levelmu, eat potion, ya perkuat Weapon!`;
  
                  await m.react("💀");
              }
  
              delete user.rpg.dungeon_session;
              db.save();
              await m.reply(reportText);
              return true;
          } else if (text === "lari" || text === "kabur" || text === "run") {
              const escapeChance = Math.random() > 0.5;
              let reportText = "";
  
              if (escapeChance) {
                  reportText += `🏃‍♂️ *Kamyab BLUR!*\n\n`;
                  reportText += `Aap turned back aur running sekuat Power. *${session.monster}* kehilangan jejakmu!\n`;
                  reportText += `Aap Mubarak baghair cedera, lekin Adventure ye sia-sia.`;
                  await m.react("💨");
              } else {
                  const hpLoss = 25;
                  user.rpg.health = Math.max(1, (user.rpg.health || 100) - hpLoss);
                  reportText += `💥 *Nakaam BLUR!*\n\n`;
                  reportText += `Kakimu tersandung bebatuan! *${session.monster}* mengejarmu aur mendaratkan cakarnya di tubuhmu!\n\n`;
                  reportText += `*💔 LOSS:*\n`;
                  reportText += `> ❤️ HP kam ho gaya: *-${hpLoss} HP*`;
                  await m.react("🩸");
              }
  
              delete user.rpg.dungeon_session;
              db.save();
              await m.reply(reportText);
              return true;
          } else {
              await m.reply(
                  `❓ *OPTIONS Nahi KNOWN*\n\n` +
                  `> Reply karein ke sath \`Attack\` ke liye melawan monster.\n` +
                  `> Reply karein ke sath \`run\` ke liye blur.\n` +
                  `> Reply karein ke sath \`cancel\` agar sahi-sahi Surrender.`,
              );
              return true;
          }
      }
  
      return false;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "dungeonAnswerHandler", { enumerable: true, get: () => dungeonAnswerHandler });
  return __hmExports
})
