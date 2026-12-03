// cr: Abdul MD
// fun/gachawaifu — ek file: metadata + code feature (gabungan se engine7/plugins/fun/gachawaifu.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gachaistri",
  "command": [
    "gachaistri"
  ],
  "category": "fun",
  "desc": "Gacha waifu impianmu, jaga perasaannya, aur jadikan dia pasanganmu!",
  "usage": ".gachawaifu | .waifuku | .tinggalinwaifu",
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
module.exports = __hm.plugin("fun/gachawaifu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gachawaifu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const { prepareWAMessageMedia, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
    name: ["gachawaifu", "waifuaction", "tinggalinwaifu", "waifuku", "istriku"],
    alias: ["gachaistri"],
    category: "fun",
    description: "Gacha waifu impianmu, jaga perasaannya, aur jadikan dia pasanganmu!",
    usage: ".gachawaifu | .waifuku | .tinggalinwaifu",
    example: ".gachawaifu",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  // umeed hai sirf game ye mazedar
  
  const waifuPool = [
    // Common (50% weight)
    { name: "Sakura Haruno", age: 16, height: "161 cm", weight: "45 kg", tier: "Common", keyword: "Sakura Haruno aesthetic icon", weightChance: 50 },
    { name: "Hinata Hyuga", age: 16, height: "160 cm", weight: "45 kg", tier: "Common", keyword: "Hinata Hyuga aesthetic anime", weightChance: 50 },
    { name: "Asuna Yuuki", age: 17, height: "168 cm", weight: "55 kg", tier: "Common", keyword: "Asuna Yuuki icon", weightChance: 50 },
    { name: "Ochako Uraraka", age: 15, height: "156 cm", weight: "43 kg", tier: "Common", keyword: "Ochako Uraraka aesthetic", weightChance: 50 },
    { name: "Nobara Kugisaki", age: 16, height: "160 cm", weight: "45 kg", tier: "Common", keyword: "Nobara Kugisaki anime icon", weightChance: 50 },
    { name: "Nami", age: 20, height: "170 cm", weight: "50 kg", tier: "Common", keyword: "Nami one piece aesthetic", weightChance: 50 },
    { name: "Nico Robin", age: 30, height: "188 cm", weight: "60 kg", tier: "Common", keyword: "Nico Robin aesthetic", weightChance: 50 },
    { name: "Rukia Kuchiki", age: 15, height: "144 cm", weight: "33 kg", tier: "Common", keyword: "Rukia Kuchiki icon", weightChance: 50 },
    { name: "Chizuru Mizuhara", age: 20, height: "162 cm", weight: "48 kg", tier: "Common", keyword: "Chizuru Mizuhara aesthetic", weightChance: 50 },
    { name: "Ruka Sarashina", age: 18, height: "153 cm", weight: "43 kg", tier: "Common", keyword: "Ruka Sarashina icon", weightChance: 50 },
    { name: "Lucy Heartfilia", age: 17, height: "165 cm", weight: "47 kg", tier: "Common", keyword: "Lucy Heartfilia aesthetic icon", weightChance: 50 },
    { name: "Erza Scarlet", age: 19, height: "169 cm", weight: "50 kg", tier: "Common", keyword: "Erza Scarlet aesthetic icon", weightChance: 50 },
  
    // Rare (30% weight)
    { name: "Miku Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Miku Nakano aesthetic icon", weightChance: 30 },
    { name: "Nino Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Nino Nakano aesthetic icon", weightChance: 30 },
    { name: "Yotsuba Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Yotsuba Nakano icon", weightChance: 30 },
    { name: "Itsuki Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Itsuki Nakano icon", weightChance: 30 },
    { name: "Ichika Nakano", age: 17, height: "165 cm", weight: "49 kg", tier: "Rare", keyword: "Ichika Nakano icon", weightChance: 30 },
    { name: "Rem", age: 17, height: "154 cm", weight: "45 kg", tier: "Rare", keyword: "Rem ReZero aesthetic", weightChance: 30 },
    { name: "Ram", age: 17, height: "154 cm", weight: "45 kg", tier: "Rare", keyword: "Ram ReZero aesthetic", weightChance: 30 },
    { name: "Shinobu Kocho", age: 18, height: "151 cm", weight: "37 kg", tier: "Rare", keyword: "Shinobu Kocho aesthetic", weightChance: 30 },
    { name: "Mitsuri Kanroji", age: 19, height: "167 cm", weight: "56 kg", tier: "Rare", keyword: "Mitsuri Kanroji aesthetic", weightChance: 30 },
    { name: "Nezuko Kamado", age: 14, height: "153 cm", weight: "45 kg", tier: "Rare", keyword: "Nezuko Kamado aesthetic", weightChance: 30 },
    { name: "Abdul MD Shinomiya", age: 17, height: "158 cm", weight: "46 kg", tier: "Rare", keyword: "Abdul MD Shinomiya aesthetic", weightChance: 30 },
  
    // Epic (15% weight)
    { name: "Elaina", age: 18, height: "155 cm", weight: "45 kg", tier: "Epic", keyword: "Elaina wandering witch aesthetic icon", weightChance: 15 },
    { name: "Yor Forger", age: 27, height: "170 cm", weight: "55 kg", tier: "Epic", keyword: "Yor Forger aesthetic icon", weightChance: 15 },
    { name: "Makima", age: 24, height: "173 cm", weight: "58 kg", tier: "Epic", keyword: "Makima aesthetic icon", weightChance: 15 },
    { name: "Power", age: 17, height: "170 cm", weight: "52 kg", tier: "Epic", keyword: "Power chainsaw man aesthetic", weightChance: 15 },
    { name: "Aqua", age: 17, height: "158 cm", weight: "47 kg", tier: "Epic", keyword: "Aqua konosuba aesthetic", weightChance: 15 },
    { name: "Hu Tao", age: 18, height: "155 cm", weight: "46 kg", tier: "Epic", keyword: "Hu Tao aesthetic icon", weightChance: 15 },
    { name: "Raiden Shogun", age: 500, height: "170 cm", weight: "55 kg", tier: "Epic", keyword: "Raiden Shogun aesthetic icon", weightChance: 15 },
    { name: "Furina", age: 500, height: "155 cm", weight: "45 kg", tier: "Epic", keyword: "Furina aesthetic icon", weightChance: 15 },
    { name: "Ganyu", age: 3000, height: "158 cm", weight: "48 kg", tier: "Epic", keyword: "Ganyu aesthetic icon", weightChance: 15 },
    { name: "Kafka", age: 25, height: "170 cm", weight: "55 kg", tier: "Epic", keyword: "Kafka honkai star rail aesthetic", weightChance: 15 },
    { name: "Firefly", age: 20, height: "158 cm", weight: "47 kg", tier: "Epic", keyword: "Firefly honkai star rail aesthetic", weightChance: 15 },
  
    // Legendary (5% weight)
    { name: "Abdul MD", age: 16, height: "170 cm", weight: "55 kg", tier: "Legendary", keyword: "Abdul MD aesthetic icon", weightChance: 5 },
    { name: "Kurumi Tokisaki", age: 17, height: "157 cm", weight: "46 kg", tier: "Legendary", keyword: "Kurumi Tokisaki aesthetic", weightChance: 5 },
    { name: "Saber (Artoria)", age: 24, height: "154 cm", weight: "42 kg", tier: "Legendary", keyword: "Saber Artoria Pendragon icon", weightChance: 5 },
    { name: "Frieren", age: 1000, height: "152 cm", weight: "40 kg", tier: "Legendary", keyword: "Frieren aesthetic icon", weightChance: 5 },
    { name: "Abdul MD", age: 20, height: "151 cm", weight: "42 kg", tier: "Legendary", keyword: "Abdul MD aesthetic icon", weightChance: 5 },
    { name: "Eula", age: 22, height: "172 cm", weight: "53 kg", tier: "Legendary", keyword: "Eula aesthetic icon", weightChance: 5 },
    { name: "Rias Gremory", age: 18, height: "172 cm", weight: "58 kg", tier: "Legendary", keyword: "Rias Gremory aesthetic icon", weightChance: 5 },
    { name: "Akeno Himejima", age: 18, height: "168 cm", weight: "54 kg", tier: "Legendary", keyword: "Akeno Himejima aesthetic icon", weightChance: 5 },
    { name: "Esdeath", age: 20, height: "170 cm", weight: "56 kg", tier: "Legendary", keyword: "Esdeath aesthetic icon", weightChance: 5 },
  ];
  
  async function getWaifuImage(keyword) {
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
      console.error("[GachaWaifu] Pinterest API error:", e.message);
    }
    return "https://i.pinimg.com/736x/8f/3e/2a/8f3e2a77ec65cdbcfad4ff3bc17e825f.jpg";
  }
  
  async function getBuffer(url) {
    try {
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 15000 });
      return Buffer.from(res.data);
    } catch {
      return null;
    }
  }
  
  function rollWaifu() {
    const totalWeight = waifuPool.reduce((acc, w) => acc + w.weightChance, 0);
    let random = Math.random() * totalWeight;
    for (const waifu of waifuPool) {
      random -= waifu.weightChance;
      if (random <= 0) return waifu;
    }
    return waifuPool[waifuPool.length - 1];
  }
  
  async function sendWaifuMessage(m, sock, waifu, textContent, customButtons = null) {
    let imgBuffer = null;
    if (waifu.imageUrl) {
      imgBuffer = await getBuffer(waifu.imageUrl);
    }
    if (!imgBuffer) {
      const newUrl = await getWaifuImage(waifu.keyword);
      waifu.imageUrl = newUrl;
      imgBuffer = await getBuffer(newUrl) || Buffer.alloc(0);
    }
  
    const media = await prepareWAMessageMedia(
      { image: imgBuffer },
      { upload: sock.waUploadToServer }
    );
  
    let buttons = customButtons;
    if (!buttons) {
      if (waifu.affection < 80) {
        buttons = [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🚶‍♂️ Ghoomna phirna", id: `${m.prefix}waifuaction jalanjalan` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "☕ Ke Kafe", id: `${m.prefix}waifuaction kafe` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎬 Dekhein Bioskop", id: `${m.prefix}waifuaction bioskop` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛍️ Belanja", id: `${m.prefix}waifuaction belanja` }) },
        ];
      } else if (waifu.affection < 100) {
        buttons = [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🫂 Peluk", id: `${m.prefix}waifuaction peluk` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💋 Cium", id: `${m.prefix}waifuaction cium` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛏️ Sleep Bareng", id: `${m.prefix}waifuaction sleep` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛁 Bath Bareng", id: `${m.prefix}waifuaction bath` }) },
        ];
      } else {
        if (!waifu.married) {
          buttons = [
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💍 Nikahi Dia", id: `${m.prefix}waifuaction Marriage` }) },
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💝 Request karein Reward", id: `${m.prefix}waifuaction Reward` }) },
          ];
        } else {
          buttons = [
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👨‍👩‍👦 Bermesraan", id: `${m.prefix}waifuaction mesra` }) },
            { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💌 Rayu Istrimu", id: `${m.prefix}waifuaction rayu` }) },
          ];
        }
      }
    }
  
    let footerText = "❤️ Jaga lagatar perasaannya ya!";
    if (customButtons) footerText = "💭 Wo waiting jawabanmu...";
    else if (waifu.married) footerText = "❤️ Aap pehle hi menikahinya!";
  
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
              title: `🌟 *${waifu.tier.toUpperCase()} TIER WAIFU* 🌟`,
              subtitle: waifu.name,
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
    if (cmd === "waifuku" || cmd === "istriku") {
      if (!user.waifu) {
        return m.reply(`⚠️ *Aap abhi nahi rakhta hai waifu!*\nMeherbani kar ke type karein *${m.prefix}gachawaifu* ke liye memulainya!`);
      }
      m.react("🕕");
      const waifu = user.waifu;
      let statusPernikahan = waifu.married ? "Ho chuka Married 💍" : "Pendekatan 💖";
      const textContent = `📸 *STATUS WAIFU Aap* 📸\n\n` +
        `💖 *Naam Complete:* ${waifu.name}\n` +
        `🎂 *Age:* ${waifu.age} saal\n` +
        `💎 *Tier:* ${waifu.tier}\n` +
        `💞 *Affection:* ${waifu.affection}/100\n` +
        `💍 *Status:* ${statusPernikahan}\n\n` +
        `Continue karein interaksi ke sath select kar raha hai ghalat ek Action Date neeche ye!`;
  
      m.react("✅");
      return await sendWaifuMessage(m, sock, waifu, textContent, null);
    }
    if (cmd === "tinggalinwaifu") {
      if (!user.waifu) {
        return m.reply(`⚠️ *Aap yahan tak ke abhi nahi ke paas hai waifu!* Kya jo chahte hain ditinggalin? Halu ya?`);
      }
  
      const waifuName = user.waifu.name;
      const waifuJid = 'waifu_' + waifuName.replace(/\s+/g, '') + '@s.whatsapp.net';
      if (user.waifu.married) {
        if (user.fun && user.fun.pasangan === waifuJid) {
          user.fun.pasangan = "";
        }
        db.setUser(waifuJid, { fun: { pasangan: "" } });
      }
  
      delete user.waifu;
      db.setUser(m.sender, user);
  
      m.react("💔");
      return m.reply(
        `💔 *Aap MEMUTUSKAN Ke liye CHHOD DIYA ${waifuName.toUpperCase()}!*\n\n` +
        `Aap mengemas Item-barangmu aur keh raha hai kepadanya ke connection ye ho chuka nahi sakta hai continued dobara. ` +
        `Wo rona tersedu-sedu aur memohon agar aap Fixed rehta hai, lekin hatimu ho chuka membeku.\n\n` +
        `Aap sab abhi Official berpisah.`
      );
    }
    if (cmd === "gachawaifu" || cmd === "gachaistri") {
      if (user.waifu) {
        m.react("😡");
        let pesanStatus = user.waifu.married ? "Wo ho chuka ban gaya istrimu!" : "Wo bohot mencintaimu!";
        return m.reply(
          `⚠️ *Aap ho chuka rakhta hai waifu!*\n\n` +
          `Naam: *${user.waifu.name}*\n` +
          `Tier: *${user.waifu.tier}*\n` +
          `Affection: *${user.waifu.affection}/100*\n\n` +
          `Mat serakah! Jaga waifu jo aap miliki abhi. ${pesanStatus} Type karein *${m.prefix}waifuku* ke liye berinteraksi dengannya.`
        );
      }
  
      const sub = (m.args[0] || "").toLowerCase();
  
      if (sub !== "start") {
        const panduan = `💕 *SYSTEM GACHA WAIFU* 💕\n\n` +
          `Simulasi Date virtual interaktif. Hasil karein waifu impianmu, dekati hatinya, aur nikahi wo!\n\n` +
          `*USAGE COMMAND:*\n` +
          `• *${m.prefix}gachawaifu* — Open kar raha hai menu Guide ye\n` +
          `• *${m.prefix}waifuku* — Open kar raha hai panel interaksi ke sath waifumu\n` +
          `• *${m.prefix}tinggalinwaifu* — Mencampakkan waifu aur mereset status\n\n` +
          `*EXPLANATION ALUR STORY:*\n` +
          `1. Press karein Button **Shuru karein Gacha** neeche ke liye hasil kar raha hai waifu pertamamu.\n` +
          `2. Hoga maujood hai 3 Fase Connection ki bunyad par Points Pyaar (Affection).\n` +
          `3. *Fase Pendekatan (< 80)*: Karein Action Standard (Date, Kafe). Options Road-jalanmu hoga memengaruhi *mood* sang waifu!\n` +
          `4. *Fase Intim (80 - 99)*: Open interaksi fisik. Dhyaan se, agar aap mesum mein waqt affection abhi bhi neecha, wo hoga gussa bada!\n` +
          `5. *Fase Married (100)*: Capai affection bhara hua aur nikahi wo ke liye hasil kar raha hai *Reward Eksklusif* berupa Coins aur limit melimpah!`;
  
        const msg = generateWAMessageFromContent(m.chat, {
          viewOnceMessage: {
            message: {
              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
              interactiveMessage: {
                body: { text: panduan },
                footer: { text: "Press karein Button neeche ke liye start kar raha hai talash jodohmu!" },
                nativeFlowMessage: {
                  buttons: [
                    { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎲 Start karein Gacha Abhi!", id: `${m.prefix}gachawaifu start` }) }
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
        const waifuData = rollWaifu();
        const waifu = {
          ...waifuData,
          affection: 50,
          married: false,
          imageUrl: await getWaifuImage(waifuData.keyword)
        };
  
        user.waifu = waifu;
        db.setUser(m.sender, user);
  
        const textContent = `🎉 *MUBARAK! Aap HASIL KAR RAHA HAI WAIFU Naya!* 🎉\n\n` +
          `💖 *Naam Complete:* ${waifu.name}\n` +
          `🎂 *Age:* ${waifu.age} saal\n` +
          `📏 *Ooncha Body:* ${waifu.height}\n` +
          `⚖️ *Bhaari Body:* ${waifu.weight}\n` +
          `💎 *Tier:* ${waifu.tier}\n` +
          `💞 *Affection:* ${waifu.affection}/100\n\n` +
          `Meherbani kar ke chunein interaksi (Date) neeche ye ke liye start kar raha hai PDKT aur upgrading Points cintanya. Dhyaan se mat pahunch gaya Points cintanya khatam ya!`;
  
        m.react("✅");
        await sendWaifuMessage(m, sock, waifu, textContent, null);
      } catch (err) {
        console.error(err);
        m.react("☢");
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
      return;
    }
    if (cmd === "waifuaction") {
      if (!user.waifu) {
        m.react("❌");
        return m.reply(`Aap abhi nahi rakhta hai waifu! Meherbani kar ke type karein *${m.prefix}gachawaifu* ke liye hasil kar raha hai waifu pertamamu.`);
      }
  
      const action = (m.args[0] || "").toLowerCase();
      let waifu = user.waifu;
      let responseText = "";
      let affectionChange = 0;
      if (action === "jalanjalan") {
        return sendWaifuMessage(m, sock, waifu, `Aap inviting *${waifu.name}* ghoomna phirna bersamamu. Chahte hain gaya kahan din ye?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🌳 Ke Park", id: `${m.prefix}waifuaction kencan_taman` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🏢 Ke Mall", id: `${m.prefix}waifuaction kencan_mall` }) }
        ]);
      }
      if (action === "kafe") {
        return sendWaifuMessage(m, sock, waifu, `Aap sab gaya ke kafe jo ho raha hits city mein. Chahte hain memesankan Drink kya untuknya?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "☕ Coffee Bitter", id: `${m.prefix}waifuaction kencan_kopi` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🍵 Matcha Latte", id: `${m.prefix}waifuaction kencan_matcha` }) }
        ]);
      }
      if (action === "bioskop") {
        return sendWaifuMessage(m, sock, waifu, `Aap sab stand samne loket bioskop. Chahte hain chunein tiket film genre kya?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💞 Romantis", id: `${m.prefix}waifuaction kencan_romantis` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👻 Horor", id: `${m.prefix}waifuaction kencan_horor` }) }
        ]);
      }
      if (action === "belanja") {
        return sendWaifuMessage(m, sock, waifu, `Aap sab berkeliling mein pusat perbelanjaan elit. Aap chahte hain membelikannya Reward kya?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "👗 Clothes Funny", id: `${m.prefix}waifuaction kencan_baju` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💎 Jewelry", id: `${m.prefix}waifuaction kencan_perhiasan` }) }
        ]);
      }
      const rejectIntimate = async () => {
        waifu.affection -= (Math.floor(Math.random() * 30) + 30);
        if (waifu.affection < 0) waifu.affection = 0;
        let outText = `💢 *PLAKK!!* Aap trying bersikap mesum ko *${waifu.name}*, lekin wo mehsoos kar raha hai aap sab abhi nahi sedekat wo! Wo menamparmu ke sath sakht aur memarahimu!`;
        await processAffection(outText, waifu.affection);
      };
  
      if (["peluk", "cium", "sleep", "mandi"].includes(action) && waifu.affection < 80) {
        return await rejectIntimate();
      }
  
      if (action === "peluk") {
        return sendWaifuMessage(m, sock, waifu, `Aap menatap *${waifu.name}* jo ho raha lengah. Kaise caramu memeluknya?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🤗 Se Peeche", id: `${m.prefix}waifuaction intim_belakang` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💑 Berhadapan", id: `${m.prefix}waifuaction intim_depan` }) }
        ]);
      }
      if (action === "cium") {
        return sendWaifuMessage(m, sock, waifu, `Face aap sab abhi bohat paas, nafasnya terasa mein wajahmu. Cium mein part kahan?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "😚 Kening", id: `${m.prefix}waifuaction intim_kening` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "💋 Lip", id: `${m.prefix}waifuaction intim_bibir` }) }
        ]);
      }
      if (action === "tidur") {
        return sendWaifuMessage(m, sock, waifu, `Aap sab merebahkan diri upar ranjang jo empuk. Jantungmu berdebar tez. Kya jo hoga aap karein?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🫂 Peluk Pulas", id: `${m.prefix}waifuaction intim_kelon` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🔥 Pemanasan", id: `${m.prefix}waifuaction intim_panas` }) }
        ]);
      }
      if (action === "mandi") {
        return sendWaifuMessage(m, sock, waifu, `*${waifu.name}* ho raha berendam mein bathtub. Aap shamil hon dakhil hon ke dalamnya. Aap chahte hain menggosok part kahan?`, [
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🛁 Back", id: `${m.prefix}waifuaction intim_punggung` }) },
          { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🧼 Shoulder Samne", id: `${m.prefix}waifuaction intim_bahu` }) }
        ]);
      }
      if (action === "kencan_taman") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🌳 Suasana Park bohat thanda. *${waifu.name}* bohat enjoying View aur ia muskurana riang sath sath menggandeng erat lenganmu!`;
      }
      else if (action === "kencan_mall") {
        affectionChange = Math.floor(Math.random() * 5) + 5;
        responseText = `🏢 Suasana mall sirf bising aur busy. Aap sab sirf berkeliling dekh raha hai Item-Item, lekin wo Fixed menghargai waqt bersamamu.`;
      }
      else if (action === "kencan_kopi") {
        affectionChange = -(Math.floor(Math.random() * 10) + 5);
        responseText = `☕ Ups, *${waifu.name}* pata chala nahi bohot zyada pasand Black Coffee jo Bitter! Wajahnya meringis waqt meminumnya. Mood- thora down.`;
      }
      else if (action === "kencan_matcha") {
        affectionChange = Math.floor(Math.random() * 15) + 10;
        responseText = `🍵 *${waifu.name}* bohat pasand karta hai Matcha Latte Sweet pesananmu! Wo nazar aa raha hai bohat khush aur lagatar muskurana Sweet padamu. Options jo exact!`;
      }
      else if (action === "kencan_romantis") {
        affectionChange = Math.floor(Math.random() * 15) + 5;
        responseText = `💞 Watching film romantis bana raha suasana Heart aap sab berdua mencair. Sepanjang film, wo chupke se menyenderkan kepalanya mein bahumu.`;
      }
      else if (action === "kencan_horor") {
        affectionChange = Math.floor(Math.random() * 10) + 15;
        responseText = `👻 *JUMPSCARE!* Kyunke fear, *${waifu.name}* menjerit aur automatic hug lenganmu ke sath bohat strong sepanjang film. Aap sab toh semakin paas!`;
      }
      else if (action === "kencan_baju") {
        affectionChange = Math.floor(Math.random() * 15) + 5;
        responseText = `👗 Aap membelikannya Dress jo bohat khoobsurat. Ia seedha memakainya aur memamerkannya padamu ke sath pipi merona!`;
      }
      else if (action === "kencan_perhiasan") {
        affectionChange = Math.floor(Math.random() * 20) + 10;
        responseText = `💎 Aap membelikannya Jewelry Expensive! Matanya berbinar khush aur ia bohat menghargai Reward mewah darimu!`;
      }
      else if (action === "intim_belakang") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🤗 Aap memeluknya erat se peeche. *${waifu.name}* thora shocked, lekin ia mehsoos kar raha hai Safe aur nyaman maujood hai mein dekapanmu.`;
      }
      else if (action === "intim_depan") {
        affectionChange = Math.floor(Math.random() * 15) + 5;
        responseText = `💑 Aap sab aapas mein berhadapan. Aap interesting pinggangnya ke sath slow aur aap sab aapas mein menatap ke sath bhara hua dein pyaara.`;
      }
      else if (action === "intim_kening") {
        affectionChange = Math.floor(Math.random() * 10) + 5;
        responseText = `😚 Aap mengecup keningnya ke sath bhara hua kelembutan. Wo hai Kiss jo tulus aur membuatnya mehsoos kar raha hai bohat disayangi.`;
      }
      else if (action === "intim_bibir") {
        affectionChange = Math.floor(Math.random() * 15) + 15;
        responseText = `💋 Aap melumat bibirnya ke sath naram lekin bhara hua gairah. Ia reply kar raha hai ciumanmu ke sath desahan chota. Night terasa bohat lamba.`;
      }
      else if (action === "intim_kelon") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🫂 Aap sirf memeluknya aur menepuk punggungnya tak ia asleep pulas. Muskurahat damai terlukis mein Face cantiknya.`;
      }
      else if (action === "intim_panas") {
        affectionChange = Math.floor(Math.random() * 20) + 15;
        responseText = `🔥 Aap start kar raha hai pemanasan naram, kiss lehernya, aur bana raha wajahnya Red merona. Ia berbisik, "Tolong naram ya night ye..."`;
      }
      else if (action === "intim_punggung") {
        affectionChange = Math.floor(Math.random() * 10) + 10;
        responseText = `🛁 Aap menggosok punggungnya jo mulus ke sath naram. Ia mendesah lega kyunke mehsoos kar raha hai rileks baad din jo lamba.`;
      }
      else if (action === "intim_bahu") {
        affectionChange = Math.floor(Math.random() * 15) + 15;
        responseText = `🧼 Aap menggosok Shoulder aur area sensitifnya. *${waifu.name}* merintih slow, mehsoos kar raha hai sharm lekin bohat enjoying sentuhanmu mein mein neem garam paani.`;
      }
      else if (action === "nikah") {
        if (waifu.affection < 100) return m.reply(`⚠️ Points affection abhi nahi mencapai 100! Mat rushing-buru melamar!`);
        if (waifu.married) return m.reply(`⚠️ Aap sab na ho chuka Married!`);
  
        waifu.married = true;
        user.limit = (user.limit || 0) + 5000;
        user.koin = (user.koin || 0) + 100000;
  
        if (!user.fun) user.fun = {};
        const waifuJid = 'waifu_' + waifu.name.replace(/\s+/g, '') + '@s.whatsapp.net';
        user.fun.pasangan = waifuJid;
        db.setUser(waifuJid, { fun: { pasangan: m.sender }, name: waifu.name });
  
        responseText = `💍 *Aap OFFICIAL MARRIED Ke sath ${waifu.name.toUpperCase()}!* 💍\n\nAap berlutut neeche Star-Star aur de raha hai Ring Diamond kepadanya. Wo rona terharu aur kaha "Iya, main chahte hain ban gaya milikmu selamanya!"\n\nKe taur par Reward Wedding (Dowry), aap hasil kar raha hai:\n- ⚡ 5000 Limit/Taqat\n- 💰 100,000 Balance/Coins\n\nStatus aap di feature \`.cekpacar\` abhi Official berpasangan dengannya!`;
        affectionChange = 0;
      }
      else if (action === "hadiah") {
        if (waifu.affection < 100) return m.reply(`⚠️ Wo abhi nahi sirf mencintaimu ke liye de raha hai Reward!`);
        affectionChange = 0;
        user.limit = (user.limit || 0) + 500;
        responseText = `💝 *${waifu.name}* ke sath muskurahat khush membawakanmu ek bekal pyaar jo Delicious!\nAapko mila ⚡ 500 Limit/Taqat!`;
      }
      else if (["mesra", "rayu"].includes(action)) {
        if (!waifu.married) return m.reply(`Action ye sirf ke liye Partner Husband Wife!`);
        affectionChange = 0;
        responseText = `👨‍👩‍👦 Aap sab berdua enjoying din-din Sweet jo damai ke taur par Partner Husband Wife jo harmonis. Cintanya padamu hoga bertahan selamanya!`;
      }
      else {
        m.react("❓");
        return m.reply(`Action nahi recognized. Meherbani kar ke istemal karein interaksi par Button waifu.`);
      }
  
      async function processAffection(customResponseText, currentAffectionVal) {
        let finalResponseText = customResponseText || responseText;
        waifu.affection += affectionChange;
        if (waifu.affection > 100) waifu.affection = 100;
        if (waifu.affection < 0) waifu.affection = 0;
  
        let sign = affectionChange > 0 ? "+" : "";
        let affectionText = `💞 *Affection changed:* ${sign}${affectionChange} (Total: ${waifu.affection}/100)`;
        if (waifu.affection === 100) affectionText = `💞 *Affection MAX! (100/100)*`;
        if (affectionChange === 0) affectionText = `💞 *Affection:* ${waifu.affection}/100`;
  
        if (waifu.affection <= 0) {
          const leavingText = `💔 *${waifu.name.toUpperCase()} DISAPPEARED Se KEHIDUPANMU!* 💔\n\n${finalResponseText}\n\n${affectionText}\n\nKyunki dein sayangnya padamu ho chuka sahi-sahi khatam (mencapai 0), wo mengemasi tamam Item-barangnya taur par chupke se. Waqt aap wake up, wo ho chuka gaya aur chhod diya ek Letter jo geela ki taraf se air matanya. Aap ho chuka kehilangan waifumu! Meherbani kar ke talash karein waifu doosra agar hatimu ho chuka Ready.\n*(Type karein ${m.prefix}gachawaifu ke liye start kar raha hai repeat)*`;
  
          if (waifu.married) {
            const waifuJid = 'waifu_' + waifu.name.replace(/\s+/g, '') + '@s.whatsapp.net';
            if (user.fun && user.fun.pasangan === waifuJid) user.fun.pasangan = "";
            db.setUser(waifuJid, { fun: { pasangan: "" } });
          }
  
          delete user.waifu;
          db.setUser(m.sender, user);
  
          m.react("💔");
          return m.reply(leavingText);
        }
  
        user.waifu = waifu;
        db.setUser(m.sender, user);
  
        const updatedText = `${finalResponseText}\n\n${affectionText}`;
        m.react(waifu.affection === 100 ? "💍" : "✨");
        await sendWaifuMessage(m, sock, waifu, updatedText, null);
      }
  
      await processAffection();
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
