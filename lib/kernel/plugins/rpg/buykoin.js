// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
  name: 'buykoin',
  alias: [],
  category: "rpg",
  description: "Exchange karein EXP ban gaya Coins",
  usage: ".buykoin <jumlah>",
  example: ".buykoin 10000",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

const EXP_PER_KOIN = 2;

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};

  const args = m.args || [];
  const amountStr = args[0];

  if (!amountStr) {
    let txt = `💱 *Khareedein Coins*\n\n`;
    txt += `> Exchange karein EXP ban gaya Coins!\n\n`;
    txt += `*📊 Kurs:*\n`;
    txt += `> 💎 ${EXP_PER_KOIN} EXP = 1 Coins\n\n`;
    txt += `*📋 Balance:*\n`;
    txt += `> 🚄 EXP: *${(user.exp || 0).toLocaleString("id-ID")}*\n`;
    txt += `> 💰 Coins: *${(user.koin || 0).toLocaleString("id-ID")}*\n\n`;
    txt += `> Misaal: \`.buykoin 10000\`\n`;
    txt += `> Hoga use kar raha hai ${10000 * EXP_PER_KOIN} EXP ke liye 10.000 Coins`;

    return m.reply(txt);
  }

  let koinAmount = 0;
  if (amountStr === "all" || amountStr === "max") {
    koinAmount = Math.floor((user.exp || 0) / EXP_PER_KOIN);
  } else {
    koinAmount = parseInt(amountStr);
  }

  if (!koinAmount || koinAmount <= 0) {
    return m.reply(`❌ Daalein Amount Coins jo valid!`);
  }

  const expNeeded = koinAmount * EXP_PER_KOIN;

  if ((user.exp || 0) < expNeeded) {
    const maxPossible = Math.floor((user.exp || 0) / EXP_PER_KOIN);
    return m.reply(
      `❌ *EXP nahi sirf!*\n\n` +
        `> Needed: *${expNeeded.toLocaleString("id-ID")} EXP*\n` +
        `> EXP aap: *${(user.exp || 0).toLocaleString("id-ID")} EXP*\n\n` +
        `> Max: *${maxPossible.toLocaleString("id-ID")} Koin*`,
    );
  }

  // Use manual user update instead of updateKoin/updateExp to do batch update
  // But since logic was db.setUser, let's stick to update logic here
  const newExp = (user.exp || 0) - expNeeded;
  const newKoin = (user.koin || 0) + koinAmount;

  db.setUser(m.sender, {
    exp: newExp,
    koin: newKoin,
  });

  await m.react("💱");

  let txt = `💱 *Exchange karein Kamyab!*\n\n`;
  txt += `*📋 Detail:*\n`;
  txt += `> 🚄 EXP: *-${expNeeded.toLocaleString("id-ID")}*\n`;
  txt += `> 💰 Coins: *+${koinAmount.toLocaleString("id-ID")}*\n\n`;
  txt += `*📊 Balance Abhi:*\n`;
  txt += `> 🚄 EXP: *${newExp.toLocaleString("id-ID")}*\n`;
  txt += `> 💰 Coins: *${newKoin.toLocaleString("id-ID")}*`;

  m.reply(txt);
}

export default rpgPlugin(pluginConfig, handler);
