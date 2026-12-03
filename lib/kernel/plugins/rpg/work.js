// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'work',
  alias: [],
  category: "rpg",
  description: "Working ke liye hasil kar raha hai paise",
  usage: ".work",
  example: ".work",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 180,
  energi: 0,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};

  const staminaCost = 10;
  user.rpg.stamina = user.rpg.stamina || 100;

  if (user.rpg.stamina < staminaCost) {
    return m.reply(`Hadeh bhai, Body aap ho chuka loyo bohot! 🥵💦\n\nWork zaroorat hai *${staminaCost} Stamina*, lekin Remaining *${user.rpg.stamina}* sirf.\nRest pehle kek, mat diforsir ntar tepar! 🛌💤`);
  }

  user.rpg.stamina -= staminaCost;

  const jobs = [
    { name: "👨‍🌾 Petani", min: 1000, max: 3000 },
    { name: "🧹 Cleaning Service", min: 2000, max: 5000 },
    { name: "📦 Kurir", min: 3000, max: 7000 },
    { name: "👨‍🍳 Koki", min: 4000, max: 10000 },
    { name: "👨‍💻 Programmer", min: 8000, max: 20000 },
    { name: "👨‍⚕️ Dokter", min: 15000, max: 30000 },
  ];

  const job = jobs[Math.floor(Math.random() * jobs.length)];
  const salary = Math.floor(Math.random() * (job.max - job.min + 1)) + job.min;
  const expGain = Math.floor(salary / 10);

  await m.reply(`Otw berangkat Work toh *${job.name.substring(3)}* pehle bhai! 🏃💼💨`);
  await new Promise((r) => setTimeout(r, 3000));

  user.koin = (user.koin || 0) + salary;
  const levelResult = await addExpWithLevelCheck(sock, m, db, user, expGain);

  db.save();

  let txt = `CIE Jo ABIS WORK! 💸\n\n`;
  txt += `Gila, gajinya lumayan bohot ye:\n`;
  txt += `💼 Profession: *${job.name}*\n`;
  txt += `💵 Salary Saaf: *+Rp ${salary.toLocaleString("id-ID")}*\n`;
  txt += `📈 EXP: *+${expGain}*\n`;
  txt += `⚡ Stamina: *-${staminaCost}*\n\n`;
  txt += `Work sakht bagai quda membuahkan nateeja bhai! Continue karein! 🐴🔥`;

  await m.reply(txt);
}

export default rpgPlugin(pluginConfig, handler);
