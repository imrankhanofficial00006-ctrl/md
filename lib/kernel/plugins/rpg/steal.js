// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'steal',
  alias: [],
  category: "rpg",
  description: "Stealing se NPC ke liye gold",
  usage: ".steal",
  example: ".steal",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 300,
  energi: 2,
  isEnabled: true,
};

const TARGETS = [
  { name: "👨‍🌾 Petani Lengah", difficulty: 1, minGold: 50, maxGold: 150, catchChance: 10 },
  { name: "👨‍💼 Pedagang Keliling", difficulty: 2, minGold: 100, maxGold: 300, catchChance: 20 },
  { name: "🧙‍♂️ Penyihir Tua", difficulty: 3, minGold: 200, maxGold: 500, catchChance: 30 },
  { name: "⚔️ Ksatria Kerajaan", difficulty: 4, minGold: 300, maxGold: 800, catchChance: 40 },
  { name: "👑 Bangsawan Sombong", difficulty: 5, minGold: 500, maxGold: 1500, catchChance: 50 },
  { name: "🏰 Raja Tiran", difficulty: 6, minGold: 1000, maxGold: 3000, catchChance: 60 },
];

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};
  if (!user.inventory) user.inventory = {};

  const staminaCost = 15;
  user.rpg.stamina = user.rpg.stamina ?? 100;

  if (user.rpg.stamina < staminaCost) {
    return m.reply(`Hadeh... chahte hain toh Thief kyun loyo? 😴\nZaroorat hai *${staminaCost} Stamina* banayein nyusup, lu sirf ke paas hai *${user.rpg.stamina}*. Rest gih!`);
  }

  user.rpg.stamina -= staminaCost;

  const userLevel = user.level || 1;
  const availableTargets = TARGETS.filter((t) => userLevel >= t.difficulty * 3);

  if (availableTargets.length === 0) {
    db.save();
    return m.reply(`Level lu abhi bhi bocil (Level ${userLevel}). Target sab se rendahan sirf Min zaroorat hai *Level 3* taake lu nahi Dead konyol! 😂`);
  }

  const target = availableTargets[Math.floor(Math.random() * availableTargets.length)];

  await m.react("🥷");
  await m.reply(`*Ngendap-ngendap...* Climbing Wall House *${target.name}*... 🥷⚔️`);
  await new Promise((r) => setTimeout(r, 2500));

  const luckBonus = (user.rpg.luck || 5) * 2;
  const adjustedCatchChance = Math.max(5, target.catchChance - luckBonus);
  const isCaught = Math.random() * 100 < adjustedCatchChance;

  if (isCaught) {
    const goldLoss = Math.floor((user.koin || 0) * 0.1);
    const healthLoss = 10 + target.difficulty * 5;

    user.koin = Math.max(0, (user.koin || 0) - goldLoss);
    user.rpg.health = Math.max(1, (user.rpg.health || 100) - healthLoss);

    db.save();

    await m.react("💀");
    return m.reply(
      `SIAAALLLL!! KESANDUNG POT FLOWER!! 💥🚨\n\n` +
        `Si *${target.name}* seedha kebangun aur mukulin lu abis-abisan!\n\n` +
        `*Loss:* \n` +
        `💸 Money berceceran: *-Rp ${goldLoss.toLocaleString()}*\n` +
        `❤️ Kena Hit: *-${healthLoss} HP*\n` +
        `⚡ Stamina Banayein Blur: *-${staminaCost}*\n\n` +
        `*Tips:* Banyakin stat *Luck* taake step Foot lu nahi bersuara bro!`
    );
  }

  const goldStolen = Math.floor(Math.random() * (target.maxGold - target.minGold)) + target.minGold;
  const expReward = 50 + target.difficulty * 30;

  user.koin = (user.koin || 0) + goldStolen;
  await addExpWithLevelCheck(sock, m, db, user, expReward);

  const bonusItem = Math.random() > 0.7;
  let bonusText = "";
  if (bonusItem) {
    const items = ["potion", "key", "gem", "ring"];
    const item = items[Math.floor(Math.random() * items.length)];
    user.inventory[item] = (user.inventory[item] || 0) + 1;
    bonusText = `\n📦 Bonus Jarahan: *${item} x1*`;
  }

  db.save();

  await m.react("💰");
  return m.reply(
    `NINJA STRIKE Kamyab! 🥷\n\n` +
      `Lu kamyab ngejarah House *${target.name}* baghair ketahuan bilkul!\n\n` +
      `*Nateeja Jarahan:* \n` +
      `💵 Gold Batangan: *+Rp ${goldStolen.toLocaleString()}*\n` +
      `EXP Menyusup: *+${expReward}*` +
      `${bonusText}\n` +
      `⚡ Stamina: *-${staminaCost}*`
  );
}

export default rpgPlugin(pluginConfig, handler);
