// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'crime',
  alias: [],
  category: "rpg",
  description: "Kar raha hai crime membobol ATM (risk ooncha)",
  usage: ".crime",
  example: ".crime",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 300,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};

  await m.react("💣");
  await m.reply("Installing Tool peretas mein ATM seberang Road... 💣💻");
  await new Promise((r) => setTimeout(r, 2500));

  const successRate = 0.5;
  const isSuccess = Math.random() < successRate;

  if (isSuccess) {
    const stolen = Math.floor(Math.random() * 15000) + 5000;
    const expGain = Math.floor(stolen / 20);

    user.koin = (user.koin || 0) + stolen;
    await addExpWithLevelCheck(sock, m, db, user, expGain);

    db.save();

    let txt = `HACKING Kamyab!! 💻💵\n\n`;
    txt += `Engine ATM ngeluarin Money kayak Waterfall! Lu seedha blur le jao koper bhara hua Money.\n\n`;
    txt += `💰 Nateeja Bobol: *+Rp ${stolen.toLocaleString("id-ID")}*\n`;
    txt += `📈 EXP Kriminal: *+${expGain}*`;

    await m.reply(txt);
  } else {
    const fine = Math.floor(Math.random() * 10000) + 5000;
    const actualFine = Math.min(fine, user.koin || 0);

    user.koin = Math.max(0, (user.koin || 0) - actualFine);
    user.rpg.health = Math.max(0, (user.rpg.health || 100) - 15);

    db.save();

    let txt = `NGIIING NGIING!! ALARM BUNYI!! 🚨🚓\n\n`;
    txt += `Sialan, mesinnya error aur Police seedha ngepung se tamam direction!\n`;
    txt += `Lu dipentung use tongkat Police lagatar dipaksa Pay karein Fine.\n\n`;
    txt += `💸 Fine Pidana: *-Rp ${actualFine.toLocaleString("id-ID")}*\n`;
    txt += `🤕 Memar Kena Pentung: *-15 HP*`;

    await m.reply(txt);
  }
}

export default rpgPlugin(pluginConfig, handler);
