// cr: Abdul MD
// canvas/fakeml — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/fakeml.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakeml",
  "command": [
    "fakeml",
    "mlbbfake",
    "mlcard",
    "mlfake"
  ],
  "category": "image",
  "desc": "banayein fake ML profile card",
  "usage": ".fakeml <nama> (reply/send karein Photo)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/fakeml", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeml.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  const _canvas = __hmNs(require("@napi-rs/canvas"));
  const axios = __hmDef(require("axios"));
  const path = __hmDef(require("path"));
  const fs = __hmDef(require("fs"));
  
  
  const { uploadTo0x0 } = require("../../lib/ext/src/lib/haimiya-tmpfiles.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "fakeml",
    alias: ["mlbbfake", "mlcard", "mlfake"],
    category: "image",
    description: "Bana raha fake ML profile card",
    usage: ".fakeml <naam> (reply/bhejein Photo)",
    example: ".fakeml Misaki",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  let fontRegistered = false;
  async function handler(m, { sock }) {
    const name = m.text?.trim();
    if (!name) {
      return m.reply(
        `🎮 *ꜰᴀᴋᴇ ᴍʟ ᴘʀᴏꜰɪʟᴇ*\n\n` +
          `> Naam likhein ke liye profile\n\n` +
          `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
          `> 1. Photo bhejein + caption \`${m.prefix}fakeml <naam>\`\n` +
          `> 2. Reply Photo ke sath \`${m.prefix}fakeml <naam>\``,
      );
    }
    let buffer = null;
    if (
      m.quoted &&
      (m.quoted.type === "imageMessage" || m.quoted.mtype === "imageMessage")
    ) {
      try {
        buffer = await m.quoted.download();
      } catch (e) { globalThis.__haimiyaCatch?.(e);
        m.reply(te(m.prefix, m.command, m.pushName));
      }
    } else if (m.isMedia && m.type === "imageMessage") {
      try {
        buffer = await m.download();
      } catch (e) { globalThis.__haimiyaCatch?.(e);
        m.reply(te(m.prefix, m.command, m.pushName));
      }
    } else {
      try {
        let te = await sock.profilePictureUrl(m.sender, "image");
        buffer = Buffer.from(
          (await axios.get(te, { responseType: "arraybuffer" })).data,
        );
      } catch (error) { globalThis.__haimiyaCatch?.(error);
        buffer = getAssetBuffer("pp-kosong");
      }
    }
    if (!buffer) {
      return m.reply(`❌ Bhejein/reply tasveer ke liye banaya gaya avatar!`);
    }
    m.react("🕕");
    try {
      const gmbr = await uploadTo0x0(buffer, {
        filename: "image.jpg",
        contentType: "image/jpeg",
      });
      await sock.sendMedia(
        m.chat,
        `https://api.nexray.web.id/maker/fakelobyml?avatar=${encodeURIComponent(gmbr.directUrl)}&nickname=${encodeURIComponent(name)}`,
        null,
        m,
        {
          type: "image",
        },
      );
      m.react("✅");
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      m.react("❌");
      m.reply(`Koshish karein dobara`);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
