// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'streamer',
  alias: [],
  category: "rpg",
  description: "Live streaming game mila Donate bada lekin risk dibanned platform!",
  usage: ".streamer",
  example: ".streamer",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 180,
  energi: 0,
  isEnabled: true,
};

async function handler(m, { sock, plugin }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};

  const staminaCost = 20;
  user.rpg.stamina = user.rpg.stamina ?? 100;

  if (user.rpg.stamina < staminaCost) {
    return m.reply(`Eye sepet kebanyakan natap Screen! 😵\n\nStreaming zaroorat hai *${staminaCost} Stamina*, Remaining Stamina aap *${user.rpg.stamina}*. Sleep pehle woi! 🛏️`);
  }

  user.rpg.stamina -= staminaCost;
  await m.react("🎥");
  await m.reply(`Salam guys, welcome back to my live stream! 🎮\nChalein hum unjuk skill Game khelein Worm... 😎`);
  await new Promise(r => setTimeout(r, 3500));

  const gacha = Math.random();

  if (gacha < 0.15) {
    const extraCooldown = 300;
    db.db.data.users[m.sender.split("@")[0]].lastStreamer = Date.now() + (extraCooldown * 1000);

    await m.react("🚫");
    return m.reply(`ACCOUNT STREAMING Aap MEIN-BANNED! 🚫😱\n\nMaujood hai viewers iseng jo ngereport Account aap gara-gara afk bohot zyada purana!\nAap nahi mila Donate kuch bhi aur **terkena penalti Ban streaming dauran 5 minute ekstra**!\n\n⚡ Stamina Fixed kam ho gaya: -${staminaCost}\n\nSabar ya bang, koshish karein ajuin banding... 😔`);
  }

  const earning = Math.floor(Math.random() * 30000) + 10000;
  let saweranPaus = 0;

  if (gacha > 0.85) {
    saweranPaus = Math.floor(Math.random() * 100000) + 50000;
  }

  const totalEarning = earning + saweranPaus;
  user.koin = (user.koin || 0) + totalEarning;
  const expGain = Math.floor(totalEarning / 30);
  await addExpWithLevelCheck(sock, m, db, user, expGain);

  await m.react("✅");
  let txt = `LIVE STREAMING Khatam! 🎥\n\n💵 Pendapatan Ad: *+Rp ${earning.toLocaleString("id-ID")}*\n`;
  if (saweranPaus > 0) txt += `🐳 SAWERAN SULTAN: *+Rp ${saweranPaus.toLocaleString("id-ID")}*\nWah, maujood hai Viewer sultan nyawer Whale! 🐋🔥\n`;
  txt += `📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nMakasih jo ho chuka nyawer! Lopyu pull!`;

  m.reply(txt);
}

export default rpgPlugin(pluginConfig, handler);
