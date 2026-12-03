// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';
import { sendRpgPreview } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'rob',
  alias: [],
  category: "rpg",
  description: "Rob paise player doosra (berisiko)",
  usage: ".rob @user",
  example: ".rob @user",
  isOwner: false,
  isPremium: false,
  isGroup: true,
  isPrivate: false,
  cooldown: 600,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();

  const target = m.mentionedJid?.[0] || m.quoted?.sender;

  if (!target) {
    return m.reply(`Hayo, chahte hain malak kaun ye? 🦹‍♂️🔪\nTag target jo chahte hain robbed hartanya!\nMisaal: \`.rob @user\``);
  }

  if (target === m.sender) {
    return m.reply(`Sick jiwa lu? Period ngerampok Wallet khud! 😂❌`);
  }

  const robber = db.getUser(m.sender);
  const victim = db.getUser(target);

  if (!victim) {
    return m.reply(`Target buronanmu nahi mila database mein! Lagta hai wo ho chuka blur duluan. 🏃💨`);
  }

  if ((victim.koin || 0) < 1000) {
    return m.reply(`Yaelah, target lu Poor bohot bura! Duitnya neeche Rp 1.000, Period tega robbed? Talash karein mangsa jo tajir ! 😤`);
  }

  if (!robber.rpg) robber.rpg = {};
  robber.rpg.health = robber.rpg.health || 100;

  if (robber.rpg.health < 30) {
    return m.reply(`Woy bos, Body lu rehta hai Bone gitu abhi bhi nekat ngerampok?! 🤒\nMin *30 HP*, HP lu sirf *${robber.rpg.health} HP*. Berobat sana!`);
  }

  await sendRpgPreview(sock, m.chat, `*Sssstttt...* Bersembunyi mein gang andhera nunggu target ke zariye... 🦹‍♂️🔪`, "🦹 BEGAL", "Beraksi!", { quoted: m });
  await new Promise((r) => setTimeout(r, 2500));

  const successRate = 0.4;
  const isSuccess = Math.random() < successRate;

  if (isSuccess) {
    const maxSteal = Math.floor((victim.koin || 0) * 0.3);
    const stolen = Math.floor(Math.random() * maxSteal) + 1000;

    victim.koin = (victim.koin || 0) - stolen;
    robber.koin = (robber.koin || 0) + stolen;

    const expGain = 300;
    await addExpWithLevelCheck(sock, m, db, robber, expGain);

    db.save();

    let txt = `ZABARDAST! TARGET Kamyab DIPALAK! 🦹‍♂️💰\n\n`;
    txt += `Lu kamyab nakutin si @${target.split("@")[0]} pahunch gaya ngencing mein Pants!\n`;
    txt += `Paise nateeja palakan: *+Rp ${stolen.toLocaleString("id-ID")}*\n`;
    txt += `Bonus EXP Begal: *+${expGain}*\n\n`;
    txt += `*Buru blur pehle polis dateng!!!* 🚓💨`;

    await m.reply(txt, { mentions: [target] });
  } else {
    const fine = Math.floor(Math.random() * 10000) + 5000;
    const actualFine = Math.min(fine, robber.koin || 0);
    const healthLoss = 25;

    robber.koin = Math.max(0, (robber.koin || 0) - actualFine);
    robber.rpg.health = Math.max(0, robber.rpg.health - healthLoss);

    db.save();

    let txt = `GOBLOK! KETAHUAN WARGA!! 🚨🤬\n\n`;
    txt += `Bukannya mila Money, lu balke ketangkep geela lagatar *digebukin warga 1 RT*!\n`;
    txt += `💸 Money lu disita RT: *-Rp ${actualFine.toLocaleString("id-ID")}*\n`;
    txt += `🤕 Body Round Belur: *-${healthLoss} HP*\n\n`;
    txt += `*MAMPUS LU, makanya mat mazaak mein chalein!* 🤣`;

    await m.reply(txt);
  }
}

export default rpgPlugin(pluginConfig, handler);
