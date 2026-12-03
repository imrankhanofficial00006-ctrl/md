// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'challenge',
  alias: [],
  category: "rpg",
  description: "Daily challenge ke liye Reward spesial",
  usage: ".challenge",
  example: ".challenge",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 0,
  isEnabled: true,
};

const CHALLENGES = [
  { name: "⚔️ Kalahkan 5 Monster", type: "kill", target: 5, reward: { gold: 500, exp: 200 } },
  { name: "🎣 Tangkap 3 Ikan", type: "fish", target: 3, reward: { gold: 300, exp: 150 } },
  { name: "⛏️ Tambang 10 Ore", type: "mine", target: 10, reward: { gold: 400, exp: 180 } },
  { name: "🌱 Panen 5 Hasil Kebun", type: "harvest", target: 5, reward: { gold: 350, exp: 160 } },
  { name: "🧪 Racik 3 Potion", type: "craft", target: 3, reward: { gold: 450, exp: 190 } },
  { name: "💰 Kumpulkan 1000 Koin", type: "earn", target: 1000, reward: { gold: 500, exp: 250 } },
  { name: "🗺️ Selesaikan 2 Ekspedisi", type: "expedition", target: 2, reward: { gold: 600, exp: 300 } },
];

function getNewDailyChallenge() {
  return {
    ...CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)],
    progress: 0,
    date: new Date().toDateString(),
    claimed: false,
  };
}

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};

  const today = new Date().toDateString();

  if (!user.rpg.dailyChallenge || user.rpg.dailyChallenge.date !== today) {
    user.rpg.dailyChallenge = getNewDailyChallenge();
    db.save();
  }

  const challenge = user.rpg.dailyChallenge;
  const isComplete = challenge.progress >= challenge.target;

  const args = m.args || [];
  const action = args[0]?.toLowerCase();

  if (action === "claim") {
    if (!isComplete) {
      return m.reply(`❌ Tantangannya abhi nahi khatam ye bhai!\nProgress aap naya: *${challenge.progress}/${challenge.target}*`);
    }

    if (challenge.claimed) {
      return m.reply(`Wah bhai, Reward ke liye din ye ho chuka taken! Intezar karein challenge naya kal ya! 😉`);
    }

    user.koin = (user.koin || 0) + challenge.reward.gold;
    await addExpWithLevelCheck(sock, m, db, user, challenge.reward.exp);

    challenge.claimed = true;
    db.save();

    await m.react("🎉");
    return m.reply(
      `🎉 *CHALLENGE DAILY Khatam!!* 🎉\n\n` +
        `Work accha bhai! Ye Reward se Guild banayein aap:\n` +
        `💰 Coins: *+Rp ${challenge.reward.gold.toLocaleString()}*\n` +
        `EXP: *+${challenge.reward.exp}*\n` +
        `\n\n` +
        `> _Tantangan naya hoga given kal morning!_`
    );
  }

  let txt = `📋 *CHALLENGE DAILY GUILD* 📋\n\n`;
  txt += `Complete karein Task sirf din ye ke liye mila paise jajan izafi bhai!\n\n`;

  txt += `*Task Aap Din Ye:*\n`;
  txt += `🎯 *${challenge.name}*\n`;
  txt += `📊 Progress: *${challenge.progress}/${challenge.target}*\n`;
  txt += `Status: ${isComplete ? "✅ *SAKTA DICLAIM!*" : "⏳ _Sedang dikerjakan..._"}\n\n`;

  txt += `*🎁 Reward Izafi:*\n`;
  txt += `💰 Coins: *Rp ${challenge.reward.gold.toLocaleString()}*\n`;
  txt += `EXP: *${challenge.reward.exp}*\n\n`;

  if (isComplete && !challenge.claimed) {
    txt += `> 💡 Chalein buruan type karein \`${m.prefix}challenge claim\` ke liye klaim hadiahnya kak!`;
  } else if (challenge.claimed) {
    txt += `> ✅ Aap hebat! Reward ho chuka taken. Kal maujood hai Mission naya dobara ya!`;
  } else {
    txt += `> Himmmat kerjainnya bhai! Agar ho chuka khatam baad mein lein hadiahnya.`;
  }

  return m.reply(txt);
}

export default rpgPlugin(pluginConfig, handler);
