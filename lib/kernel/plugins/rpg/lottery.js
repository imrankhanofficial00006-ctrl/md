// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'lottery',
  alias: [],
  category: "rpg",
  description: "Gacha/lottery ke liye Reward random",
  usage: ".lottery <1/10>",
  example: ".lottery 10",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 30,
  energi: 1,
  isEnabled: true,
};

const GACHA_POOL = [
  { item: "trash", name: "🗑️ Sampah Busuk", chance: 30, rarity: "common" },
  { item: "wood", name: "🪵 Kayu Bakar", chance: 20, qty: [3, 8], rarity: "common" },
  { item: "iron", name: "🔩 Besi Bekas", chance: 15, qty: [2, 5], rarity: "common" },
  { item: "gold", name: "🪙 Emas Batangan", chance: 10, qty: [1, 3], rarity: "uncommon" },
  { item: "potion", name: "🧪 Ramuan Sakti", chance: 8, qty: [1, 3], rarity: "uncommon" },
  { item: "diamond", name: "💎 Berlian Murni", chance: 5, qty: [1, 2], rarity: "rare" },
  { item: "goldchest", name: "🎁 Peti Emas", chance: 3, qty: [1, 1], rarity: "rare" },
  { item: "diamondchest", name: "💎 Peti Berlian", chance: 1.5, qty: [1, 1], rarity: "epic" },
  { item: "mysterybox", name: "🎲 Kotak Misteri", chance: 0.8, qty: [1, 1], rarity: "epic" },
  { item: "goldsword", name: "🗡️ Pedang Excalibur Emas", chance: 0.3, qty: [1, 1], rarity: "legendary" },
  { item: "diamondarmor", name: "🛡️ Zirah Berlian Abadi", chance: 0.2, qty: [1, 1], rarity: "legendary" },
  { item: "divinecore", name: "⚡ Inti Dewa (Divine Core)", chance: 0.1, qty: [1, 1], rarity: "mythic" },
];

const RARITY_COLORS = {
  common: "⚪",
  uncommon: "🟢",
  rare: "🔵",
  epic: "🟣",
  legendary: "🟡",
  mythic: "🔴",
};

const GACHA_COST = 500;

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.inventory) user.inventory = {};
  if (!user.rpg) user.rpg = {};

  const args = m.args || [];
  const pulls = Math.min(10, Math.max(1, parseInt(args[0]) || 1));
  const totalCost = GACHA_COST * pulls;

  if ((user.koin || 0) < totalCost) {
    return m.reply(
      `💸 *Paise LU KAM Banayein GACHA!* 💸\n\n` +
        `Qeemat Gacha: *Rp ${GACHA_COST.toLocaleString()}/Tarikan*\n` +
        `Total Needs: *Rp ${totalCost.toLocaleString()} (${pulls}x)*\n\n` +
        `Remaining Money Lu Sirf: *Rp ${(user.koin || 0).toLocaleString()}*. Work pehle mendingan!`
    );
  }

  user.koin -= totalCost;

  await m.react("🎰");
  await m.reply(`Lamp Disko menyala... Cylinder Gacha spinning hebat... Interesting *${pulls}x* Reward! 🎁`);
  await new Promise((r) => setTimeout(r, 2500));

  const results = [];
  let totalExp = 0;

  for (let i = 0; i < pulls; i++) {
    const roll = Math.random() * 100;
    let cumulative = 0;
    let result = GACHA_POOL[0];

    for (const item of GACHA_POOL) {
      cumulative += item.chance;
      if (roll <= cumulative) {
        result = item;
        break;
      }
    }

    if (result.item !== "trash") {
      const qty = result.qty ? Math.floor(Math.random() * (result.qty[1] - result.qty[0] + 1)) + result.qty[0] : 1;
      user.inventory[result.item] = (user.inventory[result.item] || 0) + qty;
      results.push({ ...result, finalQty: qty });

      const expByRarity = { common: 10, uncommon: 30, rare: 80, epic: 150, legendary: 300, mythic: 500 };
      totalExp += expByRarity[result.rarity] || 10;
    } else {
      results.push({ ...result, finalQty: 0 });
    }
  }

  await addExpWithLevelCheck(sock, m, db, user, totalExp);
  db.save();

  const grouped = {};
  for (const r of results) {
    if (!grouped[r.item]) {
      grouped[r.item] = { ...r, count: 0, totalQty: 0 };
    }
    grouped[r.item].count++;
    grouped[r.item].totalQty += r.finalQty;
  }

  let txt = `🎉 *BAMMM!!! CYLINDER OPEN!!* 🎉\n\n`;
  txt += `Withdraw karein *${pulls}x* | Keluarin Money: *Rp ${totalCost.toLocaleString()}*\n\n`;
  txt += `*🎁 Nateeja GACHA LU:* \n`;

  let hasRare = false;
  let hasLegendary = false;

  for (const [key, item] of Object.entries(grouped)) {
    const rarityIcon = RARITY_COLORS[item.rarity] || "⚪";
    if (item.item === "trash") {
      txt += `> ${rarityIcon} ${item.name} *(Ampas x${item.count})*\n`;
    } else {
      txt += `> ${rarityIcon} ${item.name} *x${item.totalQty}*\n`;
    }

    if (["epic", "legendary", "mythic"].includes(item.rarity)) hasRare = true;
    if (["legendary", "mythic"].includes(item.rarity)) hasLegendary = true;
  }

  txt += `\n📈 *Bonus EXP:* +${totalExp}\n`;

  if (hasLegendary) {
    txt += `\n *WOOOYYY!!! LU MILA ITEM LEGENDARY!! HOKI SEUMUR ALIVE KEPAKE!!*`;
  } else if (hasRare) {
    txt += `\n *Wihh mayan mila Item langka bro!*`;
  } else {
    txt += `\n🥲 *Ampas... Kebanyakan mila Item rongsok.*`;
  }

  await m.react(hasLegendary ? "🌟" : hasRare ? "🎉" : "✅");

  return m.reply(txt);
}

export default rpgPlugin(pluginConfig, handler);
