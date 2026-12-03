// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';

const pluginConfig = {
  name: 'petshop',
  alias: [],
  category: "rpg",
  description: "Khareedein pet se Shop",
  usage: ".petshop <khareedein> <pet>",
  example: ".petshop buy cat",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 0,
  isEnabled: true,
};

const PETS_FOR_SALE = {
  cat: { name: "🐱 Kucing", price: 5000, desc: "Le jao hoki (Luck ooncha, Attack ho raha)" },
  dog: { name: "🐕 Anjing", price: 6000, desc: "Penjaga loyal (Attack ooncha, Defense accha)" },
  bird: { name: "🐦 Burung", price: 4500, desc: "Lincah & Hoki (Luck bohat ooncha)" },
  fish: { name: "🐟 Ikan", price: 3000, desc: "Cheap meriah (Le jao Luck)" },
  rabbit: { name: "Kelinci", price: 5500, desc: "Mungil & gesit (Balance sab stats)" },
};

function handler(m) {
  const db = getDatabase();
  const user = db.getUser(m.sender);

  if (!user.rpg) user.rpg = {};
  if (!user.inventory) user.inventory = {};

  const args = m.args || [];
  const action = args[0]?.toLowerCase();
  const petKey = args[1]?.toLowerCase();

  if (!action || action !== "buy") {
    let txt = `Salam Petualang! Khush aamdeed Shop mein Animal Pet 🐾🏪\n`;
    txt += `Chunein dost petualanganmu jo funny-funny ye!\n\n`;

    txt += `*List Pet:*\n`;
    for (const [key, pet] of Object.entries(PETS_FOR_SALE)) {
      txt += `\n*${pet.name}*\n`;
      txt += `💰 Qeemat: Rp ${pet.price.toLocaleString()}\n`;
      txt += `📝 Trait: ${pet.desc}\n`;
      txt += `👉 Adopsi: \`.petshop khareedein ${key}\`\n`;
    }

    txt += `\n\n💰 *Paise Aap:* Rp ${(user.koin || 0).toLocaleString()}`;
    return m.reply(txt);
  }

  if (action === "buy") {
    if (!petKey) {
      return m.reply(`Hayo, chahte hain adopsi Animal kya ye? Sebutin jenisnya ! 😂\nMisaal: \`${m.prefix}petshop khareedein cat\``);
    }

    if (user.rpg.pet) {
      return m.reply(`Waduh bhai, aap na ho chuka ke paas hai Pet! 😭\nKasihan baad mein wo jealous. Lepas pehle Pet lamamu ya koshish karein System kawin silang (\`.breeding\`).`);
    }

    const petToBuy = PETS_FOR_SALE[petKey];
    if (!petToBuy) {
      return m.reply(`Sorry bhai, Animal Type wo dobara khali ya waqai nahi sold yahan! ❌\nCheck karein daftarnya dobara use \`${m.prefix}petshop\``);
    }

    if ((user.koin || 0) < petToBuy.price) {
      return m.reply(`Aduh uangnya kam ye banayein Fee adopsi bhai! 😭\nTotal biayanya Rp ${petToBuy.price.toLocaleString()} lekin paise Elder Sibling sirf Rp ${(user.koin || 0).toLocaleString()}`);
    }

    user.koin -= petToBuy.price;

    user.rpg.pet = {
      type: petKey,
      name: petToBuy.name.split(" ")[1] || "My Pet",
      level: 1,
      exp: 0,
      hunger: 80,
      stats: null,
    };

    db.save();

    return m.reply(
      `MUBARAK! 🎉🎉\n\n` +
        `Aap Official mengadopsi *${petToBuy.name}*!\n` +
        `💰 Fee Adopsi: *Rp -${petToBuy.price.toLocaleString()}*\n\n` +
        `Wo ho chuka nahi sabar pengen ghoomna phirna sama aap. Mat bhool gaya dein eat aur check karein statusnya istemal karein \`${m.prefix}pet\` ya! 🐾`
    );
  }
}

export default rpgPlugin(pluginConfig, handler);
