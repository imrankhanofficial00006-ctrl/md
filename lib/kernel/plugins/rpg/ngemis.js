// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
import { addExpWithLevelCheck } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'ngemis',
  alias: [],
  category: "rpg",
  description: "Ngemis mein Street ke sath chance sakta hai Rice Bungkus (Add karein Stamina)",
  usage: ".ngemis",
  example: ".ngemis",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 120,
  energi: 0,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};

  const staminaCost = 5;
  user.rpg.stamina = user.rpg.stamina ?? 100;

  if (user.rpg.stamina < staminaCost) {
    return m.reply(`Power khatam banayein melas! 🥺\n\nNgemis zaroorat hai *${staminaCost} Stamina*, Remaining Stamina aap *${user.rpg.stamina}*. Nahi strong mangap dobara... 💔`);
  }

  user.rpg.stamina -= staminaCost;
  await m.react("🤲");
  await m.reply(`Pak, bu, request karein sedekahnya thora... 🥺\nUmeed hai maujood hai dermawan ke zariye mein perempatan ye... 🚶‍♂️`);
  await new Promise(r => setTimeout(r, 3000));

  const gacha = Math.random();

  if (gacha < 0.3) {
    const heal = Math.floor(Math.random() * 20) + 10;
    user.rpg.stamina = Math.min(100, user.rpg.stamina + heal);
    await m.react("🍱");
    return m.reply(`ALHAMDULILLAH DIKASIH RICE FIELD! 🍱\n\nMaujood hai Father-Father accha Heart jo dein aap bungkus Rice Remaining rapet!\n Stamina badh gaya: *+${heal}*\n💵 Paise mila: 0\n\nWah, Stomach Pait bhar gaya Heart khush! 🥰`);
  }

  if (gacha > 0.9) {
    await m.react("💢");
    return m.reply(`DIUSIR PREMAN MARKET! 💢\n\n"Woi, ye lapak main! Gaya lo!"\nAap run fear baghair mila sepeser pun...\n⚡ Stamina: -${staminaCost}\n\nMushkil bohot search karein lahan ngemis jaman abhi! 😭`);
  }

  const earning = Math.floor(Math.random() * 3000) + 500;
  user.koin = (user.koin || 0) + earning;
  const expGain = Math.floor(earning / 10);
  await addExpWithLevelCheck(sock, m, db, user, expGain);

  await m.react("✅");
  m.reply(`Nateeja NGEMIS Din Ye! 🤲\n\n💵 Pendapatan Receh: *+Rp ${earning.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nBersyukur upar nikmat din ye, agarche receh jo important halal! 🙏`);
}

export default rpgPlugin(pluginConfig, handler);
