// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { sendRpgPreview } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'coinflip',
  alias: [],
  category: "rpg",
  description: "Gambling coin flip",
  usage: ".coinflip <heads/tails> <bet>",
  example: ".coinflip heads 5000",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  const args = m.args || [];
  const choice = args[0]?.toLowerCase();
  const bet = parseInt(args[1]);

  if (!choice || (choice !== "heads" && choice !== "tails" && choice !== "h" && choice !== "t")) {
    return m.reply(
      `🪙 *Guess karein Coins Bandar* 🪙\n\n` +
        `Chunein tasveer Garuda (Heads) ya Number (Tails)!\n\n` +
        `*Khelne ka tareeqa:*\n` +
        `👉 \`.coinflip heads <taruhan>\`\n` +
        `👉 \`.coinflip tails <taruhan>\``
    );
  }

  if (!bet || bet < 1000) {
    return m.reply(`Bet receh rejected! Min *Rp 1.000* ya bos! 🪙`);
  }

  if ((user.koin || 0) < bet) {
    return m.reply(`Kahan Coins lu? Mein kantong Remaining *Rp ${(user.koin || 0).toLocaleString("id-ID")}* sirf, sok chahte hain Bet *Rp ${bet.toLocaleString("id-ID")}*! 😜`);
  }

  user.koin -= bet;

  const userChoice = choice === "heads" || choice === "h" ? "heads" : "tails";
  const result = Math.random() < 0.5 ? "heads" : "tails";
  const emoji = result === "heads" ? "🦅" : "🪙";

  await sendRpgPreview(sock, m.chat, `*CLING!* Coins Gold dilempar ooncha ke Air... spinning-play karein... 🪙`, "🪙 COINFLIP", "Flipping!", { quoted: m });
  await new Promise((r) => setTimeout(r, 2500));

  const isWin = userChoice === result;

  let txt = `*PLAK!* Bandar close kar raha hai Coins mein tangannya! 👋\n\n`;
  txt += `Tebakan Lu: *${userChoice.toUpperCase()}*\n`;
  txt += `Coins Showing: *${result.toUpperCase()}* ${emoji}\n\n`;

  if (isWin) {
    const winnings = bet * 2;
    user.koin = (user.koin || 0) + winnings;
    txt += `🎉 *ZABARDAST! TEBAKAN LU SAHI!*\n`;
    txt += `💰 Cuan: *+Rp ${winnings.toLocaleString("id-ID")}*`;
  } else {
    txt += `🤣 *HAHAHA! LU Ghalat GUESS KAREIN!*\n`;
    txt += `💸 Coins withdrawn bandar: *-Rp ${bet.toLocaleString("id-ID")}*`;
  }

  db.save();
  await sendRpgPreview(sock, m.chat, txt, "🪙 COINFLIP", "Result!", {
    quoted: m,
  });
}

export default rpgPlugin(pluginConfig, handler);
