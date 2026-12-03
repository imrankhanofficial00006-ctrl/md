// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { sendRpgPreview } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'dice',
  alias: [],
  category: "rpg",
  description: "Lempar Dice ke liye gambling",
  usage: ".dice <1-6> <bet>",
  example: ".dice 6 5000",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 15,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  const args = m.args || [];
  const guess = parseInt(args[0]);
  const bet = parseInt(args[1]);

  if (!guess || guess < 1 || guess > 6) {
    return m.reply(
      `🎲 *Bandar Dice Street* 🎲\n\n` +
        `Guess karein number jo bakal bahir niklein! (1-6)\n\n` +
        `*Khelne ka tareeqa:*\n` +
        `👉 \`.dice <number> <taruhan>\`\n\n` +
        `*Contoh:*\n` +
        `👉 \`.dice 6 5000\``
    );
  }

  if (!bet || bet < 1000) {
    return m.reply(`Kahan maujood hai bandar nerima Bet segitu! Min le jao *Rp 1.000* sini! 🎲`);
  }

  if ((user.koin || 0) < bet) {
    return m.reply(`Money lu kam bos! Mein saku sirf maujood hai *Rp ${(user.koin || 0).toLocaleString("id-ID")}*. Mat ngutang di mari! 😤`);
  }

  user.koin -= bet;

  await sendRpgPreview(sock, m.chat, `🎲 Bandar mengocok Dice mein mein mangkok Wood... *krok krok krok*...`, "🎲 DICE STREET", "Rolling!", { quoted: m });
  await new Promise((r) => setTimeout(r, 2500));

  const result = Math.floor(Math.random() * 6) + 1;
  const diceEmoji = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][result - 1];

  const isWin = guess === result;

  let txt = `*MANGKOK OPENED!* 🎲💥\n\n`;
  txt += `Tebakan Lu: *${guess}*\n`;
  txt += `Eye Dice: *${result}* ${diceEmoji}\n\n`;

  if (isWin) {
    const winnings = bet * 5;
    user.koin = (user.koin || 0) + winnings;
    txt += `🎉 *GILA LU HOKI BOHOT!*\n`;
    txt += `💰 Paise Berlipat 5x: *+Rp ${winnings.toLocaleString("id-ID")}*`;
  } else {
    txt += `🤣 *HAHAHA MAMPUS LU Ghalat!*\n`;
    txt += `💸 Money Lu Withdrawn Bandar: *-Rp ${bet.toLocaleString("id-ID")}*`;
  }

  db.save();
  await sendRpgPreview(sock, m.chat, txt, "🎲 RESULT DICE", "Result!", { quoted: m });
}

export default rpgPlugin(pluginConfig, handler);
