// cr: Abdul MD
// rpg/Courier — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/Courier.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Courier",
  "command": [
    "kurir",
    "antar",
    "paket"
  ],
  "category": "rpg",
  "desc": "Nganter Package log, awas Dog galak!",
  "usage": ".kurir",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 120,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/kurir", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kurir.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "kurir",
    alias: ["antar", "paket"],
    category: "rpg",
    description: "Nganter Package shakhs, awas Dog galak!",
    usage: ".kurir",
    example: ".kurir",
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
    
    const staminaCost = 15;
    user.rpg.stamina = user.rpg.stamina ?? 100;
  
    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Waist encok kebanyakan le jao kardus! 😩\n\nCourier zaroorat hai *${staminaCost} Stamina*, Remaining Stamina aap *${user.rpg.stamina}*. Ngurut pehle gih! 💆‍♂️`);
    }
  
    user.rpg.stamina -= staminaCost;
    await m.react("📦");
    await m.reply(`Pakettt!!! 📦\nSearch kar raha hai Address jo ke mutabiq mein maps... 🗺️`);
    await new Promise(r => setTimeout(r, 3000));
  
    const gacha = Math.random();
  
    if (gacha < 0.2) {
      const extraStamina = 10;
      user.rpg.stamina = Math.max(0, user.rpg.stamina - extraStamina);
      
      const expGain = 500;
      await addExpWithLevelCheck(sock, m, db, user, expGain);
      
      await m.react("🐕");
      return m.reply(`GUK GUK GUK! DIKEJAR DOG GALAK! 🐕💨\n\nAap run Perimeter komplek ke liye nyelametin Package shakhs!\n⚡ Stamina Izafi: -${extraStamina}\n📈 EXP Kompensasi Run: *+${expGain}*\n💵 Pendapatan: 0 (Paketnya dilempar ke Fence)\n\nBreath ngos-ngosan bohot asli! 🥵`);
    }
  
    const items = ["Dokumen Rahasia", "Clothes Online", "Skincare Bini Log", "Panci Emak-emak"];
    const item = items[Math.floor(Math.random() * items.length)];
    const earning = Math.floor(Math.random() * 15000) + 5000;
    let tips = 0;
  
    if (gacha > 0.8) {
      tips = Math.floor(Math.random() * 10000) + 2000;
    }
  
    const totalEarning = earning + tips;
    user.koin = (user.koin || 0) + totalEarning;
    const expGain = Math.floor(totalEarning / 20);
    await addExpWithLevelCheck(sock, m, db, user, expGain);
  
    await m.react("✅");
    let txt = `ALHAMDULILLAH PACKAGE PAHUNCH GAYA! 📦✨\n\nItem: *${item}*\n💵 Ongkir: *+Rp ${earning.toLocaleString("id-ID")}*\n`;
    if (tips > 0) txt += `🎁 Tips Izafi: *+Rp ${tips.toLocaleString("id-ID")}*\n`;
    txt += `📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nSuccess nganter exact waqt! 🚚💨`;
    m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
