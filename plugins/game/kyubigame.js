// cr: Abdul MD
// game/kyubigame — ek file: metadata + code feature (gabungan se engine3/plugins/game/kyubigame.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kyubigame",
  "command": [
    "kyubigame",
    "kyubi",
    "naruto",
    "shinobi"
  ],
  "category": "game",
  "desc": "Jelajahi World shinobi aur hadapi Enemy Ninja Strongest",
  "usage": ".kyubigame",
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
module.exports = __hm.plugin("game/kyubigame", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kyubigame.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "kyubigame",
      alias: ["kyubi", "naruto", "shinobi"],
      category: "game",
      description: "Jelajahi World shinobi aur hadapi Enemy Ninja Strongest",
      usage: ".kyubigame",
      example: ".kyubigame",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true,
  };
  
  const LOCATIONS = [
      {
          id: 1,
          name: "🍃 Desa Konoha",
          levelReq: 1,
          monsters: [
              "Genin Pemula",
              "Bandit Liar",
              "Dog Forest",
              "Ninja Pengintai",
          ],
          minReward: 100,
          maxReward: 300,
          dropChance: 40,
      },
      {
          id: 2,
          name: "🌳 Hutan Kematian",
          levelReq: 5,
          monsters: [
              "Ninja Otogakure",
              "Tiger Raksasa",
              "Lipan Poison",
              "Snake Orochimaru",
          ],
          minReward: 250,
          maxReward: 500,
          dropChance: 45,
      },
      {
          id: 3,
          name: "☁️ Padang Petir",
          levelReq: 10,
          monsters: [
              "Ninja Kumo",
              "Samurai Iron",
              "Owl Lightning",
              "Wolf Electricity",
          ],
          minReward: 400,
          maxReward: 800,
          dropChance: 50,
      },
      {
          id: 4,
          name: "🦇 Gua Akatsuki",
          levelReq: 15,
          monsters: [
              "Klon Zetsu Putih",
              "Kelelawar Poisonous",
              "Boneka Sasori",
              "Ninja Pelarian",
          ],
          minReward: 600,
          maxReward: 1200,
          dropChance: 55,
      },
      {
          id: 5,
          name: "🌊 Lembah Akhir",
          levelReq: 25,
          monsters: [
              "Ninja Pembunuh",
              "Mizukage Klon",
              "Uchiha Ghost",
              "Patung Golem",
          ],
          minReward: 900,
          maxReward: 1700,
          dropChance: 60,
      },
      {
          id: 6,
          name: "💥 Medan Perang Shinobi",
          levelReq: 35,
          monsters: [
              "Zetsu Raksasa",
              "Edo Tensei Kage",
              "Shinobi Undead",
              "Pasukan Klon",
          ],
          minReward: 1300,
          maxReward: 2400,
          dropChance: 65,
      },
      {
          id: 7,
          name: "🦊 Kurama's Cage",
          levelReq: 50,
          monsters: [
              "Chakra Ekor Sembilan",
              "Kyubi Liar",
              "Kurama Kegelapan",
              "Roh Bijuu",
          ],
          minReward: 2500,
          maxReward: 4500,
          dropChance: 75,
      }
  ];
  
  const LOOT_TABLE = [
      { item: "kunai", chance: 40, qty: [2, 5], icon: "🗡️" },
      { item: "shuriken", chance: 35, qty: [3, 6], icon: "⚔️" },
      { item: "chakra", chance: 30, qty: [1, 3], icon: "🌀" },
      { item: "scroll", chance: 15, qty: [1, 2], icon: "📜" },
      { item: "bowlramen", chance: 20, qty: [1, 2], icon: "🍜" },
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
  
          const session = user.rpg.kyubigame_session || null;
          const userLevel = user.level || 1;
  
          if (session) {
              const SESSION_TIMEOUT = 5 * 60 * 1000;
              if (Date.now() - session.time > SESSION_TIMEOUT) {
                  delete user.rpg.kyubigame_session;
                  db.save();
              } else {
                  return m.reply(
                      `⚔️ *MISSION SHINOBI Abhi bhi On*\n\n` +
                      `Aap abhi bhi maujood hai mein medan pertempuran!\n` +
                      `> Paigham ko reply karein aakhri bot ke sath (\`Attack\` / \`run\`) ya cancel karein Mission (type karein \`cancel\`).`,
                  );
              }
          }
  
          const available = LOCATIONS.filter((d) => userLevel >= d.levelReq);
          if (available.length === 0) {
              return m.reply(
                  `❌ *LEVEL BOHOT LOW HAI*\n\n> Level aap waqt ye hai *${userLevel}*. Aap zaroorat hai Min level *1* ke liye start kar raha hai Adventure shinobi.`,
              );
          }
  
          user.rpg.kyubigame_session = {
              stage: "lobi",
              time: Date.now(),
          };
          db.save();
  
          let txt = `⛩️ *LOBI SHINOBI*\n\n`;
          txt += `📊 *Aadad-o-shumar Shinobi:*\n`;
          txt += `> Level: *${userLevel}*\n`;
          txt += `> Stamina: *${user.rpg.stamina ?? 100}/100*\n\n`;
          txt += `Chunein Location Mission jo chahte hain aap jelajahi:\n\n`;
  
          for (const d of LOCATIONS) {
              if (userLevel >= d.levelReq) {
                  txt += `🔓 *${d.id}.* ${d.name} (Lv ${d.levelReq}+)\n`;
              } else {
                  txt += `> 🔒 *${d.id}.* ${d.name} (Zaroorat hai Lv ${d.levelReq})\n`;
              }
          }
          txt += `\n> 💡 Paigham ko reply karein ye ke sath *number* Location Mission (misaal: \`1\`) ya type karein \`cancel\` ke liye bahir niklein.`;
  
          return m.reply(txt);
      } catch (error) {
          console.error(error);
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function kyubigameAnswerHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
  
      const db = getDatabase();
      const user = db.getUser(m.sender);
  
      if (!user || !user.rpg || !user.rpg.kyubigame_session) return false;
  
      const session = user.rpg.kyubigame_session;
      const SESSION_TIMEOUT = 5 * 60 * 1000;
      if (Date.now() - session.time > SESSION_TIMEOUT) {
          delete user.rpg.kyubigame_session;
          db.save();
          await m.reply(
              `⏰ *MISSION EXPIRED*\n\n> Session Mission shinobi aap ho chuka hangus kyunke nahi on dauran 5 minute.`,
          );
          return true;
      }
  
      const text = m.body.trim().toLowerCase();
      const userLevel = user.level || 1;
  
      if (text === "batal" || text === "cancel" || text === "keluar") {
          delete user.rpg.kyubigame_session;
          db.save();
          await m.reply(`🚪 Aap kamyab cancel kar raha hai Mission aur wapis village ke sath Mubarak.`);
          return true;
      }
  
      if (session.stage === "lobi") {
          const choiceId = parseInt(text);
          if (isNaN(choiceId)) return false;
  
          const location = LOCATIONS.find((d) => d.id === choiceId);
  
          if (!location) {
              await m.reply(
                  `❌ *MISSION Nahi VALID*\n\n> Location number ${choiceId} nahi maujood hai mein Map shinobi.`,
              );
              return true;
          }
  
          if (userLevel < location.levelReq) {
              await m.reply(
                  `🔒 *MISSION LOCKED*\n\n> Level aap (*Lv ${userLevel}*) abhi nahi sirf ke liye memasuki *${location.name}*.\n> Aap zaroorat hai Min *Lv ${location.levelReq}*.`,
              );
              return true;
          }
  
          const staminaCost = 30;
          user.rpg.stamina = user.rpg.stamina ?? 100;
  
          if (user.rpg.stamina < staminaCost) {
              await m.reply(
                  `⚡ *CHAKRA/STAMINA Nahi SIRF*\n\n` +
                  `Aap zaroorat hai kam az kam *${staminaCost} Stamina* ke liye dakhil hon.\n` +
                  `Remaining Stamina aap waqt ye sirf *${user.rpg.stamina}*.\n\n` +
                  `> 💡 *Tips:* Istemal karein command \`.rest\` ya cancel karein pehle (type karein \`cancel\`).`,
              );
              return true;
          }
  
          user.rpg.stamina -= staminaCost;
          const monster =
              location.monsters[Math.floor(Math.random() * location.monsters.length)];
          const monsterPower = location.levelReq * 10 + Math.floor(Math.random() * 30);
  
          user.rpg.kyubigame_session = {
              stage: "encounter",
              locationId: location.id,
              locationName: location.name,
              levelReq: location.levelReq,
              monster: monster,
              monsterPower: monsterPower,
              maxReward: location.maxReward,
              minReward: location.minReward,
              dropChance: location.dropChance,
              time: Date.now(),
          };
  
          db.save();
  
          await m.react("⛩️");
          let txt = `⛩️ *MEMASUKI AREA MISSION*\n\n`;
          txt += `Aap jumping perlahan menyusuri *${location.name}*...\n`;
          txt += `> ⚡ Stamina kam ho gaya *${staminaCost}*\n\n`;
          txt += `Achanak, ek *👹 ${monster}* melesat se kegelapan aur menghadang jalanmu!\n\n`;
          txt += `*⚔️ KYA Jo Chahte hain Aap KAREIN?*\n`;
          txt += `> Paigham ko reply karein ye ke sath \`Attack\` ke liye melawan\n`;
          txt += `> Paigham ko reply karein ye ke sath \`run\` ke liye mundur (berisiko)`;
  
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
                  const ryoReward =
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
  
                  user.koin = (user.koin || 0) + ryoReward;
                  await addExpWithLevelCheck(sock, m, db, user, expReward);
  
                  reportText += `🎉 *MISSION Kamyab!*\n\n`;
                  reportText += `Ke sath jutsu OFF kar raha hai, aap kamyab defeat *${session.monster}*!\n\n`;
                  reportText += `*🎁 REWARD PENYELESAIAN MISSION:*\n`;
                  reportText += `> ✨ EXP: *+${Math.floor(expReward)}*\n`;
                  reportText += `> 💰 Ryo (Coins): *+${ryoReward.toLocaleString()}*\n`;
  
                  if (droppedItems.length > 0) {
                      reportText += `\n*📦 ITEM JARAHAN SHINOBI:*\n`;
                      reportText += `> ${droppedItems.join("\n> ")}\n`;
                  }
  
                  await m.react("🏆");
              } else {
                  const ryoLoss = Math.floor((user.koin || 0) * 0.15);
                  user.koin = Math.max(0, (user.koin || 0) - ryoLoss);
                  user.rpg.health = Math.max(1, (user.rpg.health || 100) - 40);
  
                  reportText += `💀 *MISSION Nakaam!*\n\n`;
                  reportText += `Kekuatanmu abhi nahi sebanding! *${session.monster}* hitting mundur khud ke sath telak.\n`;
                  reportText += `Aap kamyab use kar raha hai jutsu substitusi aur merangkak bahir niklein ke sath Body bhara hua wound.\n\n`;
                  reportText += `*💔 LOSS:*\n`;
                  reportText += `> 💸 Paise fall: *-${ryoLoss.toLocaleString()} Ryo*\n`;
                  reportText += `> ❤️ HP kam ho gaya: *-40 HP*\n\n`;
                  reportText += `> 💡 *Tips:* Naikan levelmu, eat ramen, ya perkuat jutsumu!`;
  
                  await m.react("💀");
              }
  
              delete user.rpg.kyubigame_session;
              db.save();
              await m.reply(reportText);
              return true;
          } else if (text === "lari" || text === "kabur" || text === "run") {
              const escapeChance = Math.random() > 0.5;
              let reportText = "";
  
              if (escapeChance) {
                  reportText += `🏃‍♂️ *Kamyab BLUR!*\n\n`;
                  reportText += `Aap melemparkan bom Smoke aur running sekuat Power. *${session.monster}* kehilangan jejakmu!\n`;
                  reportText += `Aap Mubarak baghair cedera, lekin Adventure ye sia-sia.`;
                  await m.react("💨");
              } else {
                  const hpLoss = 25;
                  user.rpg.health = Math.max(1, (user.rpg.health || 100) - hpLoss);
                  reportText += `💥 *Nakaam BLUR!*\n\n`;
                  reportText += `Kakimu tersandung jebakan ninja! *${session.monster}* mengejarmu aur mendaratkan serangannya di tubuhmu!\n\n`;
                  reportText += `*💔 LOSS:*\n`;
                  reportText += `> ❤️ HP kam ho gaya: *-${hpLoss} HP*`;
                  await m.react("🩸");
              }
  
              delete user.rpg.kyubigame_session;
              db.save();
              await m.reply(reportText);
              return true;
          } else {
              await m.reply(
                  `❓ *Command Nahi KNOWN*\n\n` +
                  `> Reply karein ke sath \`Attack\` ke liye melawan Enemy.\n` +
                  `> Reply karein ke sath \`run\` ke liye blur.\n` +
                  `> Reply karein ke sath \`cancel\` agar chahte hain cancel kar raha hai Mission.`,
              );
              return true;
          }
      }
  
      return false;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "kyubigameAnswerHandler", { enumerable: true, get: () => kyubigameAnswerHandler });
  return __hmExports
})
