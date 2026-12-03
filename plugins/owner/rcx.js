// cr: Abdul MD
// owner/rcx — ek file: metadata + code feature (gabungan se engine8/plugins/owner/rcx.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "rcx",
  "command": [
    "rcx",
    "slken"
  ],
  "category": "owner",
  "desc": "Sticker reaction numpuk N kali ke Message jo di-reply",
  "usage": ".rcx <jumlah> (reply Message target)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/rcx", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rcx.js'
  const __hmExports = {};
  // plugins/owner/rcx.js
  // Bhejein sticker reaction (associationType: 11) N baar ke EK paigham jo mein-reply,
  // taake numpuk toh Row chota neeche paigham wo — Effect ".slken"
  
  const pluginConfig = {
    name: ["rcx", "slken"],
    alias: [],
    category: "owner",
    description: "Sticker reaction numpuk N kali ke paigham jo di-reply",
    usage: ".rcx <jumlah> (reply paigham target)",
    example: ".rcx 5",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  // ================= FILL KAREIN DATA STICKER YAHAN =================
  const STICKER = {
    url: "https://mmg.whatsapp.net/v/t62.15575-24/867836421_1135144482223779_7676474370535765552_n.enc?ccb=11-4&oh=01_Q5Aa5wGKVj6MQphisRZmorqwo_KTk8HoQ9RYxprltHZtajK-dQ&oe=6B0DF68C&_nc_sid=5e03e0&mms3=true",
    fileSha256: "r4dFbiV/+HFDzSLgz7kX0hCOQtin1C2+RtkxB2klaYA=",
    fileEncSha256: "lIU/wNkCTDAPtchEeTQYTTo3UuhfqRMLC0MY9VOTSdI=",
    mediaKey: "wxVPNH2BfjeD1jX+Fl4S7FSGJ/4RWhJ5ioTyWuzUjdA=",
    mimetype: "image/webp",
    directPath:
      "/v/t62.15575-24/867836421_1135144482223779_7676474370535765552_n.enc?ccb=11-4&oh=01_Q5Aa5wGKVj6MQphisRZmorqwo_KTk8HoQ9RYxprltHZtajK-dQ&oe=6B0DF68C&_nc_sid=5e03e0",
    isLottie: false,
  };
  // =============================================================
  
  const MAX_RCX = 20; // limit Safe taake nahi rate-limit
  const DELAY_MS = 300;
  
  // ---------- Logger console ----------
  const TAG = "[rcx]";
  const ts = () => new Date().toISOString();
  
  function logInfo(step, extra = "") {
    console.log(`${ts()} ${TAG} ${step}`, extra);
  }
  
  function logError(step, err, ctx = {}) {
    console.error(`\n${ts()} ${TAG} ❌ ERROR mein step: ${step}`);
    console.error("Paigham  :", err?.message || err);
    console.error("Stack  :", err?.stack || "(maujood nahi hai stack)");
    if (Object.keys(ctx).length) console.error("Context:", ctx);
    console.error("");
  }
  
  const toBuf = (b64) => Buffer.from(String(b64 || ""), "base64");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  
  function validateSticker(s) {
    const wajib = ["url", "fileSha256", "fileEncSha256", "mediaKey", "mimetype", "directPath"];
    return wajib.filter((k) => !s[k]);
  }
  
  async function handler(m, { sock }) {
    let step = "validasi input";
  
    try {
      const kosong = validateSticker(STICKER);
      if (kosong.length) {
        console.error(`${ts()} ${TAG} ⚠️ Field STICKER abhi nahi filled: ${kosong.join(", ")}`);
        return m.reply(`❌ Field STICKER abhi nahi filled: ${kosong.join(", ")}`);
      }
  
      const jumlahRaw = (m.args && m.args[0]) || "";
      let jumlah = parseInt(jumlahRaw, 10);
      if (!Number.isFinite(jumlah) || jumlah <= 0) {
        return m.reply(
          `*Penggunaan:*\n${m.prefix}${m.command} <jumlah>\nMessage ko reply karein target pehle.\n\n*Misaal:*\n${m.prefix}${m.command} 5`,
        );
      }
      if (jumlah > MAX_RCX) {
        jumlah = MAX_RCX;
        await m.reply(`⚠️ Dibatasi Max ${MAX_RCX} taake Safe se rate-limit WA.`);
      }
  
      step = "check karein Message target";
      const targetKey = m.quoted?.key || m.key;
      if (!targetKey) {
        return m.reply("❌ Paigham ko reply karein jo chahte hain mein-react pehle.");
      }
      logInfo("target", `paigham id=${targetKey.id}`);
  
      step = "react";
      await m.react("🕕");
  
      step = "send karein sticker reaction repeating";
      const stickerMessage = {
        url: STICKER.url,
        fileSha256: toBuf(STICKER.fileSha256),
        fileEncSha256: toBuf(STICKER.fileEncSha256),
        mediaKey: toBuf(STICKER.mediaKey),
        mimetype: STICKER.mimetype,
        directPath: STICKER.directPath,
        isLottie: STICKER.isLottie,
      };
  
      let sukses = 0;
      for (let i = 0; i < jumlah; i++) {
        try {
          const payload = {
            messageContextInfo: {
              messageAssociation: {
                associationType: 11,
                parentMessageKey: targetKey,
              },
            },
            stickerMessage,
          };
          await sock.relayMessage(m.chat, payload, {});
          sukses++;
        } catch (errSatu) {
          logError(`bhejein reaction ke-${i + 1}`, errSatu);
        }
        await sleep(DELAY_MS);
      }
  
      step = "react Success";
      await m.react("✅");
      logInfo("complete", `${sukses}/${jumlah} kamyab bheja gaya ke paigham ${targetKey.id}`);
      await m.reply(`✅ Kamyab bhejein ${sukses}/${jumlah} sticker reaction ke 1 paigham.`);
    } catch (err) {
      logError(step, err, { chat: m?.chat, command: m?.command });
      try {
        await m.react("☢");
        await m.reply(`❌ Error mein step *${step}*\n${err?.message || err}`);
      } catch (err2) {
        logError("send karein Notification error", err2);
      }
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
