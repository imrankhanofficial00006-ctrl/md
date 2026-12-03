// cr: Abdul MD
// fun/gachahusbu — ek file: metadata + code feature (gabungan se engine7/plugins/fun/gachahusbu.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gachasuami",
  "command": [
    "gachasuami"
  ],
  "category": "fun",
  "desc": "Gacha husbu impianmu, rebut hatinya, aur jadikan dia pasanganmu!",
  "usage": ".gachahusbu | .husbuku | .tinggalinhusbu",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/gachahusbu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gachahusbu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const { prepareWAMessageMedia, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
    name: ["gachahusbu", "husbuaction", "tinggalinhusbu", "husbuku", "suamiku"],
    alias: ["gachasuami"],
    category: "fun",
    description: "Gacha husbu impianmu, rebut hatinya, aur jadikan dia pasanganmu!",
    usage: ".gachahusbu | .husbuku | .tinggalinhusbu",
    example: ".gachahusbu",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  const husbuPool = [
    // Common (50% weight)
    { name: "Yuji Itadori", age: 16, height: "173 cm", weight: "80 kg", tier: "Common", keyword: "Yuji Itadori aesthetic icon", weightChance: 50 },
    { name: "Denji", age: 17, height: "173 cm", weight: "65 kg", tier: "Common", keyword: "Denji aesthetic icon", weightChance: 50 },
    { name: "Loid Forger", age: 28, height: "187 cm", weight: "75 kg", tier: "Common", keyword: "Loid Forger aesthetic", weightChance: 50 },
    { name: "Tanjiro Kamado", age: 15, height: "165 cm", weight: "61 kg", tier: "Common", keyword: "Tanjiro Kamado icon", weightChance: 50 },
    { name: "Zenitsu Agatsuma", age: 16, height: "164.5 cm", weight: "58 kg", tier: "Common", keyword: "Zenitsu Agatsuma aesthetic", weightChance: 50 },
    { name: "Izuku Midoriya", age: 16, height: "166 cm", weight: "60 kg", tier: "Common", keyword: "Izuku Midoriya anime icon", weightChance: 50 },
    { name: "Katsuki Bakugo", age: 16, height: "172 cm", weight: "63 kg", tier: "Common", keyword: "Katsuki Bakugo aesthetic", weightChance: 50 },
    { name: "Tobio Kageyama", age: 16, height: "181 cm", weight: "66 kg", tier: "Common", keyword: "Tobio Kageyama icon", weightChance: 50 },
    { name: "Asta", age: 16, height: "155 cm", weight: "55 kg", tier: "Common", keyword: "Asta Black Clover aesthetic", weightChance: 50 },
    { name: "Toge Inumaki", age: 17, height: "164 cm", weight: "58 kg", tier: "Common", keyword: "Toge Inumaki aesthetic icon", weightChance: 50 },
  
    // Rare (30% weight)
    { name: "Megumi Fushiguro", age: 15, height: "175 cm", weight: "60 kg", tier: "Rare", keyword: "Megumi Fushiguro aesthetic icon", weightChance: 30 },
    { name: "Shoto Todoroki", age: 16, height: "176 cm", weight: "62 kg", tier: "Rare", keyword: "Shoto Todoroki aesthetic", weightChance: 30 },
    { name: "Giyuu Tomioka", age: 21, height: "176 cm", weight: "69 kg", tier: "Rare", keyword: "Giyuu Tomioka aesthetic icon", weightChance: 30 },
    { name: "Sanji", age: 21, height: "180 cm", weight: "66 kg", tier: "Rare", keyword: "Sanji one piece aesthetic", weightChance: 30 },
    { name: "Roronoa Zoro", age: 21, height: "181 cm", weight: "71 kg", tier: "Rare", keyword: "Roronoa Zoro aesthetic", weightChance: 30 },
    { name: "Diluc", age: 22, height: "185 cm", weight: "72 kg", tier: "Rare", keyword: "Diluc aesthetic icon", weightChance: 30 },
    { name: "Kamisato Ayato", age: 24, height: "188 cm", weight: "75 kg", tier: "Rare", keyword: "Kamisato Ayato aesthetic icon", weightChance: 30 },
    { name: "Tenguzui Uzui", age: 23, height: "198 cm", weight: "95 kg", tier: "Rare", keyword: "Tengen Uzui aesthetic", weightChance: 30 },
    { name: "Kyojuro Rengoku", age: 20, height: "177 cm", weight: "72 kg", tier: "Rare", keyword: "Kyojuro Rengoku aesthetic", weightChance: 30 },
  
    // Epic (15% weight)
    { name: "Levi Ackerman", age: 30, height: "160 cm", weight: "65 kg", tier: "Epic", keyword: "Levi Ackerman aesthetic icon", weightChance: 15 },
    { name: "Itachi Uchiha", age: 21, height: "178 cm", weight: "58 kg", tier: "Epic", keyword: "Itachi Uchiha aesthetic icon", weightChance: 15 },
    { name: "Kakashi Hatake", age: 30, height: "181 cm", weight: "67 kg", tier: "Epic", keyword: "Kakashi Hatake aesthetic", weightChance: 15 },
    { name: "Zhongli", age: 6000, height: "190 cm", weight: "80 kg", tier: "Epic", keyword: "Zhongli aesthetic icon", weightChance: 15 },
    { name: "Tartaglia (Childe)", age: 21, height: "185 cm", weight: "74 kg", tier: "Epic", keyword: "Tartaglia Genshin aesthetic", weightChance: 15 },
    { name: "Neuvillette", age: 500, height: "188 cm", weight: "75 kg", tier: "Epic", keyword: "Neuvillette aesthetic icon", weightChance: 15 },
    { name: "Jing Yuan", age: 700, height: "185 cm", weight: "75 kg", tier: "Epic", keyword: "Jing Yuan honkai star rail aesthetic", weightChance: 15 },
    { name: "Dan Heng", age: 25, height: "180 cm", weight: "70 kg", tier: "Epic", keyword: "Aur Heng IL aesthetic icon", weightChance: 15 },
    { name: "Aventurine", age: 22, height: "183 cm", weight: "73 kg", tier: "Epic", keyword: "Aventurine honkai star rail aesthetic", weightChance: 15 },
    { name: "Kaeluc (Kaeya)", age: 22, height: "186 cm", weight: "75 kg", tier: "Epic", keyword: "Kaeya Genshin aesthetic", weightChance: 15 },
  
    // Legendary (5% weight)
    { name: "Gojo Satoru", age: 28, height: "190 cm", weight: "85 kg", tier: "Legendary", keyword: "Gojo Satoru aesthetic icon", weightChance: 5 },
    { name: "Ryomen Sukuna", age: 1000, height: "173 cm", weight: "80 kg", tier: "Legendary", keyword: "Sukuna aesthetic icon", weightChance: 5 },
    { name: "Toji Fushiguro", age: 30, height: "185 cm", weight: "90 kg", tier: "Legendary", keyword: "Toji Fushiguro aesthetic", weightChance: 5 },
    { name: "Gilgamesh", age: 3000, height: "182 cm", weight: "68 kg", tier: "Legendary", keyword: "Gilgamesh Fate aesthetic", weightChance: 5 },
    { name: "Sesshomaru", age: 900, height: "185 cm", weight: "75 kg", tier: "Legendary", keyword: "Sesshomaru aesthetic icon", weightChance: 5 },
    { name: "Alhaitham", age: 25, height: "188 cm", weight: "76 kg", tier: "Legendary", keyword: "Alhaitham aesthetic icon", weightChance: 5 },
    { name: "Dazai Osamu", age: 22, height: "181 cm", weight: "67 kg", tier: "Legendary", keyword: "Dazai Osamu aesthetic", weightChance: 5 },
  ];
  
  async function getHusbuImage(keyword) {
    try {
      const res = await axios.get(`https://api.cuki.biz.id/api/search/pinterest?apikey=${(global.apiKeys && global.apiKeys.cuki) || ''}&query=${encodeURIComponent(keyword)}&type=image`);
      const results = res.data?.data?.results;
      if (results && results.length > 0) {
        const validImages = results.filter((item) => item.image_url);
        if (validImages.length > 0) {
          const limit = Math.min(15, validImages.length);
          return validImages[Math.floor(Math.random() * limit)].image_url;
        }
      }
    } catch (e) {
      console.error("[GachaHusbu] Pinterest API error:", e.message);
    }
    return "https://i.pinimg.com/736x/8f/3e/2a/8f3e2a77ec65cdbcfad4ff3bc17e825f.jpg"; // Placeholder fall-back
  }
  
  async function getBuffer(url) {
    try {
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 15000 });
      return Buffer.from(res.data);
    } catch {
      return null;
    }
  }
  
  function rollHusbu() {
    const totalWeight = husbuPool.reduce((acc, h) => acc + h.weightChance, 0);
    let random = Math.random() * totalWeight;
    for (const husbu of husbuPool) {
      random -= husbu.weightChance;
      if (random <= 0) return husbu;
    }
    return husbuPool[husbuPool.length - 1];
  }
  
  async function sendHusbuMessage(m, sock, husbu, textContent, customButtons = null) {
    let imgBuffer = null;
    if (husbu.imageUrl) {
      imgBuffer = await getBuffer(husbu.imageUrl);
    }
    if (!imgBuffer) {
      const newUrl = await getHusbuImage(husbu.keyword);
      husbu.imageUrl = newUrl;
      imgBuffer = await getBuffer(newUrl) || Buffer.alloc(0);
    }
  
    const media = await prepareWAMessageMedia(
      { image: imgBuffer },
      { upload: sock.waUploadToServer }
    );
  
    let buttons = customButtons;
    if (!buttons) {
      if (husbu.affection < 80) {
        buttons = [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🚶‍♀️ Ghoomna phirna", id: `${m.prefix}husbuaction jalanjalan` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "☕ Nongkrong di Kafe", id: `${m.prefix}husbuaction kafe` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎬 Dekhein Bioskop", id: `${m.prefix}husbuaction bioskop` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛍️ Buy karein Clothes", id: `${m.prefix}husbuaction belanja` }) },
        ];
      } else if (husbu.affection < 100) {
        buttons = [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🫂 Peluk Punggungnya", id: `${m.prefix}husbuaction peluk` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💋 Cium Pipinya", id: `${m.prefix}husbuaction cium` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛏️ Sleep Bareng", id: `${m.prefix}husbuaction sleep` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛁 Bath Bareng", id: `${m.prefix}husbuaction bath` }) },
        ];
      } else {
        if (!husbu.married) {
          buttons = [
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💍 Accept Lamarannya", id: `${m.prefix}husbuaction Marriage` }) },
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💝 Request karein Money Belanja", id: `${m.prefix}husbuaction Reward` }) },
          ];
        } else {
          buttons = [
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👨‍👩‍👦 Habiskan Time Saath", id: `${m.prefix}husbuaction mesra` }) },
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💌 Goda Suamimu", id: `${m.prefix}husbuaction rayu` }) },
          ];
        }
      }
    }
  
    let footerText = "❤️ Ke liye wo luluh aur Pyaar ho gaya padamu!";
    if (customButtons) footerText = "💭 Wo waiting jawabanmu...";
    else if (husbu.married) footerText = "❤️ Aap hai istrinya jo sah!";
  
    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
          },
          interactiveMessage: {
            body: { text: textContent },
            footer: { text: footerText },
            header: {
              title: `🌟 *${husbu.tier.toUpperCase()} TIER HUSBANDO* 🌟`,
              subtitle: husbu.name,
              hasMediaAttachment: true,
              imageMessage: media.imageMessage
            },
            nativeFlowMessage: { buttons }
          }
        }
      }
    }, { quoted: m });
  
    await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    if (!user) return;
  
    const cmd = m.command.toLowerCase();
    if (cmd === "husbuku" || cmd === "suamiku") {
      if (!user.husbu) {
        return m.reply(`⚠️ *Aap abhi nahi rakhta hai husbu!*\nMeherbani kar ke type karein *${m.prefix}gachahusbu* ke liye memulainya!`);
      }
      m.react("🕕");
      const husbu = user.husbu;
      let statusPernikahan = husbu.married ? "Ho chuka Married 💍" : "Pendekatan 💖";
      const textContent = `📸 *STATUS HUSBU Aap* 📸\n\n` +
        `💖 *Naam Complete:* ${husbu.name}\n` +
        `🎂 *Age:* ${husbu.age} saal\n` +
        `💎 *Tier:* ${husbu.tier}\n` +
        `💞 *Affection:* ${husbu.affection}/100\n` +
        `💍 *Status:* ${statusPernikahan}\n\n` +
        `Continue karein interaksi ke sath select kar raha hai ghalat ek Action Date neeche ye!`;
  
      m.react("✅");
      return await sendHusbuMessage(m, sock, husbu, textContent, null);
    }
    if (cmd === "tinggalinhusbu") {
      if (!user.husbu) {
        return m.reply(`⚠️ *Aap yahan tak ke abhi nahi ke paas hai husbu!* Talash karein pehle gih!`);
      }
  
      const husbuName = user.husbu.name;
      const husbuJid = 'husbu_' + husbuName.replace(/\s+/g, '') + '@s.whatsapp.net';
      if (user.husbu.married) {
        if (user.fun && user.fun.pasangan === husbuJid) {
          user.fun.pasangan = "";
        }
        db.setUser(husbuJid, { fun: { pasangan: "" } });
      }
  
      delete user.husbu;
      db.setUser(m.sender, user);
  
      m.react("💔");
      return m.reply(
        `💔 *Aap MENCAMPAKKAN ${husbuName.toUpperCase()}!*\n\n` +
        `Aap returning Item-barangnya aur memintanya ke liye gaya. ` +
        `Wo menatapmu ke sath Eye mayoos jo mendalam, turned back baghair sepatah Word pun, phir disappeared beech mein Rain.\n\n` +
        `Aap sab abhi Official berpisah.`
      );
    }
    if (cmd === "gachahusbu" || cmd === "gachasuami") {
      if (user.husbu) {
        m.react("😡");
        let pesanStatus = user.husbu.married ? "Wo ho chuka ban gaya suamimu!" : "Wo ho raha berusaha meluluhkan hatimu!";
        return m.reply(
          `⚠️ *Aap ho chuka rakhta hai Husbu!*\n\n` +
          `Naam: *${user.husbu.name}*\n` +
          `Tier: *${user.husbu.tier}*\n` +
          `Affection: *${user.husbu.affection}/100*\n\n` +
          `Mat serakah! Jaga husbu jo aap miliki abhi. ${pesanStatus} Type karein *${m.prefix}husbuku* ke liye berinteraksi dengannya.`
        );
      }
  
      const sub = (m.args[0] || "").toLowerCase();
  
      if (sub !== "start") {
        const panduan = `💕 *SYSTEM GACHA HUSBU* 💕\n\n` +
          `Simulasi Date virtual interaktif ke liye hasil kar raha hai laki-laki anime idamanmu! Withdraw karein perhatiannya, banayein wo Pyaar ho gaya, aur nikahi wo!\n\n` +
          `*USAGE COMMAND:*\n` +
          `• *${m.prefix}gachahusbu* — Open kar raha hai menu Guide ye\n` +
          `• *${m.prefix}husbuku* — Open kar raha hai panel interaksi ke sath husbumu\n` +
          `• *${m.prefix}tinggalinhusbu* — Mencampakkan husbu aur mereset status\n\n` +
          `*EXPLANATION ALUR STORY:*\n` +
          `1. Press karein Button **Shuru karein Gacha** neeche ke liye memanggil ladka terganteng ke kehidupanmu.\n` +
          `2. Hoga maujood hai 3 Fase Connection ki bunyad par Points Pyaar (Affection).\n` +
          `3. *Fase Pendekatan (< 80)*: Chunein route Date! Har pilihanmu hoga memengaruhi perasaannya padamu.\n` +
          `4. *Fase Intim (80 - 99)*: Agar wo ho chuka nyaman, interaksi jo zyada mesra hoga Open. Lekin mat kelewat limit pehle waktunya, ya wo bakal *ilfeel*!\n` +
          `5. *Fase Married (100)*: Banayein wo bertekuk Knee aur melamarmu ke liye hasil kar raha hai *Reward Eksklusif* berupa Coins aur limit!`;
  
        const msg = generateWAMessageFromContent(m.chat, {
          viewOnceMessage: {
            message: {
              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
              interactiveMessage: {
                body: { text: panduan },
                footer: { text: "Press karein Button neeche ke liye memanggil calon jodohmu!" },
                nativeFlowMessage: {
                  buttons: [
                    { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎲 Panggil Husbando Abhi!", id: `${m.prefix}gachahusbu start` }) }
                  ]
                }
              }
            }
          }
        }, { quoted: m });
        return await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
      }
  
      m.react("🕕");
      try {
        const husbuData = rollHusbu();
        const husbu = {
          ...husbuData,
          affection: 50,
          married: false,
          imageUrl: await getHusbuImage(husbuData.keyword)
        };
  
        user.husbu = husbu;
        db.setUser(m.sender, user);
  
        const textContent = `🎉 *KYAAA! Aap HASIL KAR RAHA HAI HUSBANDO Naya!* 🎉\n\n` +
          `💖 *Naam Complete:* ${husbu.name}\n` +
          `🎂 *Age:* ${husbu.age} saal\n` +
          `📏 *Ooncha Body:* ${husbu.height}\n` +
          `⚖️ *Bhaari Body:* ${husbu.weight}\n` +
          `💎 *Tier:* ${husbu.tier}\n` +
          `💞 *Affection:* ${husbu.affection}/100\n\n` +
          `Meherbani kar ke chunein interaksi neeche ye ke liye start kar raha hai PDKT. Jawab ke sath dhyaan se agar perasaannya padamu semakin mein!`;
  
        m.react("✅");
        await sendHusbuMessage(m, sock, husbu, textContent, null);
      } catch (err) {
        console.error(err);
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
      return;
    }
    if (cmd === "husbuaction") {
      if (!user.husbu) {
        m.react("❌");
        return m.reply(`Aap abhi nahi rakhta hai husbu! Meherbani kar ke type karein *${m.prefix}gachahusbu* ke liye hasil kar raha hai husbando pertamamu.`);
      }
  
      const action = (m.args[0] || "").toLowerCase();
      let husbu = user.husbu;
      let responseText = "";
      let affectionChange = 0;
      if (action === "jalanjalan") {
        return sendHusbuMessage(m, sock, husbu, `Aap aur *${husbu.name}* ho raha Road berdua. Wo nazar aa raha hai bore. Chahte hain membawanya kahan?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🌳 Ke Park Piknik", id: `${m.prefix}husbuaction kencan_taman` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎢 Ke Amusement Park", id: `${m.prefix}husbuaction kencan_mall` }) }
        ]);
      }
      if (action === "kafe") {
        return sendHusbuMessage(m, sock, husbu, `*${husbu.name}* mentraktirmu mein kafe favoritnya. Waqt memesan Coffee, wo pooch raha hai selera minumanmu.`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "☕ Coffee Bitter", id: `${m.prefix}husbuaction kencan_kopi` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🍓 Strawberry Milk", id: `${m.prefix}husbuaction kencan_matcha` }) }
        ]);
      }
      if (action === "bioskop") {
        return sendHusbuMessage(m, sock, husbu, `Aap sab gaya dekhein ke bioskop. Wo menyuruhmu select kar raha hai filmnya. Film kya jo aap chunein?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💥 Film Action", id: `${m.prefix}husbuaction kencan_romantis` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👻 Film Horor", id: `${m.prefix}husbuaction kencan_horor` }) }
        ]);
      }
      if (action === "belanja") {
        return sendHusbuMessage(m, sock, husbu, `Aap sab gaya ke pusat perbelanjaan. *${husbu.name}* menawarkan membelikan koi cheez untukmu. Aap request karein kya?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👕 Jacket Awesome Partner", id: `${m.prefix}husbuaction kencan_baju` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💍 Ring Mewah", id: `${m.prefix}husbuaction kencan_perhiasan` }) }
        ]);
      }
      const rejectIntimate = async () => {
        husbu.affection -= (Math.floor(Math.random() * 30) + 30);
        if (husbu.affection < 0) husbu.affection = 0;
        let outText = `💢 *STOP KAREIN!* Aap bertindak bohot zyada agresif mein waqt perasaannya abhi bhi samar! *${husbu.name}* menepis tanganmu ke sath Face gussa aur mayoos! "Aap menganggapku kya?!" bentaknya.`;
        await processAffection(outText, husbu.affection);
      };
  
      if (["peluk", "cium", "sleep", "mandi"].includes(action) && husbu.affection < 80) {
        return await rejectIntimate();
      }
  
      if (action === "peluk") {
        return sendHusbuMessage(m, sock, husbu, `Aap dekh raha hai Back chauda *${husbu.name}*. Chance accha, aap memeluknya! Mein part kahan?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🤗 Peluk Pinggangnya", id: `${m.prefix}husbuaction intim_belakang` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💪 Pegang Tangannya Erat", id: `${m.prefix}husbuaction intim_depan` }) }
        ]);
      }
      if (action === "cium") {
        return sendHusbuMessage(m, sock, husbu, `Wajahnya bohat paas menatapmu ke sath tez. Aap memberanikan diri menciumnya. Kahan?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "😚 Cium Pipinya", id: `${m.prefix}husbuaction intim_kening` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💋 Cium Bibirnya", id: `${m.prefix}husbuaction intim_bibir` }) }
        ]);
      }
      if (action === "tidur") {
        return sendHusbuMessage(m, sock, husbu, `Night larut, aap sab maujood hai mein Room berdua. Wo menarikmu ke pelukannya. Kya reaksimu?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🫂 Senderan di Dadanya", id: `${m.prefix}husbuaction intim_kelon` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🔥 Reply karein Ke sath Gairah", id: `${m.prefix}husbuaction intim_panas` }) }
        ]);
      }
      if (action === "mandi") {
        return sendHusbuMessage(m, sock, husbu, `*${husbu.name}* menarikmu dakhil hon ke Bathroom bersamanya. Wajahnya muskurana menggoda. Kya jo aap karein?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛁 Membasuh Punggungnya", id: `${m.prefix}husbuaction intim_punggung` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🧼 Usap Dadanya jo Plane", id: `${m.prefix}husbuaction intim_bahu` }) }
        ]);
      }
  
      if (action === "kencan_taman") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🌳 *${husbu.name}* bohat enjoying Wind thanda aur menghabiskan waqt ke sath tiduran mein pangkuanmu mein Park.`;
      }
      else if (action === "kencan_mall") {
        affectionChange = Math.floor(Math.random() * 15) + 10;
        responseText = `🎢 Playing mein Amusement Park pata chala bohat mazedar baginya! *${husbu.name}* won boneka Bear bada aur memberikannya padamu.`;
      }
      else if (action === "kencan_kopi") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `☕ "Options jo elegan," pujinya padamu. Aap sab drinking Coffee Bitter sath sath mengobrol mazedar, wo nazar aa raha hai bohat nyaman mengobrol denganmu.`;
      }
      else if (action === "kencan_matcha") {
        affectionChange = -(Math.floor(Math.random() * 10) + 5);
        responseText = `🍓 Wo membelikanmu Drink Sweet, lekin rupanya obrolan aap sab thora kam nyambung. Wo tampak agak bore aur chup sirf.`;
      }
      else if (action === "kencan_romantis") {
        affectionChange = Math.floor(Math.random() * 15) + 10;
        responseText = `💥 Dekhein film action hai hal favoritnya! Sepanjang film wo holding tanganmu ke sath erat kyunke bohot zyada mazedar.`;
      }
      else if (action === "kencan_horor") {
        affectionChange = Math.floor(Math.random() * 5) + 5;
        responseText = `👻 *JUMPSCARE!* Aap refleks jumping memeluknya. Wo thora hasna lekin phir mendekapmu ke liye melindungimu se Taste dar.`;
      }
      else if (action === "kencan_baju") {
        affectionChange = Math.floor(Math.random() * 15) + 10;
        responseText = `👕 Wo membelikanmu Jacket couple jo bohat cocok! Wo muskurana fakhar melihatmu use karta hai Clothes kembar dengannya.`;
      }
      else if (action === "kencan_perhiasan") {
        affectionChange = -(Math.floor(Math.random() * 10) + 10);
        responseText = `💍 "Uangku nahi sebanyak wo mahina ye," keluhnya sath sath mendesah bhaari. Wo rejected membelikannya aur mehsoos kar raha hai aap bohot zyada materialistis.`;
      }
      else if (action === "intim_belakang") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🤗 Wo shocked waqt aap hug pinggangnya se peeche, lekin telinganya memerah. Wo mengelus tanganmu slow.`;
      }
      else if (action === "intim_depan") {
        affectionChange = Math.floor(Math.random() * 15) + 10;
        responseText = `💪 Aap holding tangannya ke sath erat. Wo muskurana naram aur back menggenggam tanganmu sath sath menatap matamu mein-mein.`;
      }
      else if (action === "intim_kening") {
        affectionChange = Math.floor(Math.random() * 10) + 5;
        responseText = `😚 Aap mengecup pipinya. Wo terkekeh slow aur reply kar raha hai mengecup keningmu ke sath bohat halka garam.`;
      }
      else if (action === "intim_bibir") {
        affectionChange = Math.floor(Math.random() * 20) + 10;
        responseText = `💋 Aap kiss bibirnya taur par mendadak. Wo membulatkan matanya sesaat pehle interesting pinggangmu aur reply kar raha hai lumatannya ke sath ganas.`;
      }
      else if (action === "intim_kelon") {
        affectionChange = Math.floor(Math.random() * 15) + 10;
        responseText = `🫂 Aap merebahkan Head mein dadanya jo Plane. Wo mengelus rambutmu perlahan sath sath membisikkan betapa berartinya khud baginya.`;
      }
      else if (action === "intim_panas") {
        affectionChange = Math.floor(Math.random() * 20) + 15;
        responseText = `🔥 Aap menatap matanya ke sath bhara hua gairah. Wo menyeringai patla, "Kau jo memintanya..." ucapnya ke sath awaz serak jo seksi pehle menerkammu.`;
      }
      else if (action === "intim_punggung") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🛁 Aap membasuh punggungnya perlahan. Sentuhan tanganmu membuatnya rileks aur ia menghembuskan Breath lega sath sath memejamkan Eye.`;
      }
      else if (action === "intim_bahu") {
        affectionChange = Math.floor(Math.random() * 15) + 15;
        responseText = `🧼 Waqt aap mengusap dadanya jo Plane, wo interesting Breath tez aur meraih tanganmu. "Kau sengaja menggodaku, ya?" bisiknya.`;
      }
      else if (action === "nikah") {
        if (husbu.affection < 100) return m.reply(`⚠️ Points affection abhi nahi mencapai 100! Intezar karein pahunch gaya wo sahi-sahi melamarmu!`);
        if (husbu.married) return m.reply(`⚠️ Aap sab na ho chuka Married!`);
  
        husbu.married = true;
        user.limit = (user.limit || 0) + 5000;
        user.koin = (user.koin || 0) + 100000;
  
        if (!user.fun) user.fun = {};
        const husbuJid = 'husbu_' + husbu.name.replace(/\s+/g, '') + '@s.whatsapp.net';
        user.fun.pasangan = husbuJid;
        db.setUser(husbuJid, { fun: { pasangan: m.sender }, name: husbu.name });
  
        responseText = `💍 *Aap OFFICIAL RECEIVED LAMARAN ${husbu.name.toUpperCase()}!* 💍\n\nWo berlutut mein hadapanmu sath sath menyodorkan Ring Diamond jo khoobsurat, "Maukah kau ban gaya istriku selamanya?" tanyanya. Waqt aap mengangguk, wo seedha menggendong aur menciummu bhara hua happiness!\n\nKe taur par Nafkah pehla darinya, aap hasil kar raha hai:\n- ⚡ 5000 Limit/Taqat\n- 💰 100,000 Balance/Coins\n\nStatus aap di feature \`.cekpacar\` abhi Official berpasangan dengannya!`;
        affectionChange = 0;
      }
      else if (action === "hadiah") {
        if (husbu.affection < 100) return m.reply(`⚠️ Suamimu ho raha Busy working, mat diganggu!`);
        affectionChange = 0;
        user.koin = (user.koin || 0) + 5000;
        responseText = `💝 *${husbu.name}* de raha hai Card kreditnya kepadamu sath sath muskurana, "Istemal karein sirf sepuasnya, Pyaara."\nAapko mila 💰 5,000 Coins se suamimu!`;
      }
      else if (["mesra", "rayu"].includes(action)) {
        if (!husbu.married) return m.reply(`Action ye sirf ke liye Partner Husband Wife!`);
        affectionChange = 0;
        responseText = `👨‍👩‍👦 Aap sab berdua enjoying eat night romantis jo damai. Tatapan cintanya nahi kabhi luntur, wo bohat bersyukur memilikimu ke taur par istrinya.`;
      }
      else {
        m.react("❓");
        return m.reply(`Action nahi recognized. Meherbani kar ke istemal karein interaksi par Button.`);
      }
  
      async function processAffection(customResponseText, currentAffectionVal) {
        let finalResponseText = customResponseText || responseText;
        husbu.affection += affectionChange;
        if (husbu.affection > 100) husbu.affection = 100;
        if (husbu.affection < 0) husbu.affection = 0;
  
        let sign = affectionChange > 0 ? "+" : "";
        let affectionText = `💞 *Affection changed:* ${sign}${affectionChange} (Total: ${husbu.affection}/100)`;
        if (husbu.affection === 100) affectionText = `💞 *Affection MAX! (100/100)*`;
        if (affectionChange === 0) affectionText = `💞 *Affection:* ${husbu.affection}/100`;
  
        if (husbu.affection <= 0) {
          const leavingText = `💔 *${husbu.name.toUpperCase()} MENINGGALKANMU SELAMANYA!* 💔\n\n${finalResponseText}\n\n${affectionText}\n\nKyunki dein sayangnya padamu ho chuka sahi-sahi khatam (mencapai 0), wo mengemasi tamam Item-barangnya. Waqt aap trying menahannya, wo menepis tanganmu. "Connection hum sirf pahunch gaya yahan," ucapnya thanda pehle gaya. Aap ho chuka kehilangan suamimu! Meherbani kar ke talash karein husbu doosra agar hatimu ho chuka Ready.\n*(Type karein ${m.prefix}gachahusbu ke liye start kar raha hai repeat)*`;
  
          if (husbu.married) {
            const husbuJid = 'husbu_' + husbu.name.replace(/\s+/g, '') + '@s.whatsapp.net';
            if (user.fun && user.fun.pasangan === husbuJid) user.fun.pasangan = "";
            db.setUser(husbuJid, { fun: { pasangan: "" } });
          }
  
          delete user.husbu;
          db.setUser(m.sender, user);
  
          m.react("💔");
          return m.reply(leavingText);
        }
  
        user.husbu = husbu;
        db.setUser(m.sender, user);
  
        const updatedText = `${finalResponseText}\n\n${affectionText}`;
        m.react(husbu.affection === 100 ? "💍" : "✨");
        await sendHusbuMessage(m, sock, husbu, updatedText, null);
      }
  
      await processAffection();
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
