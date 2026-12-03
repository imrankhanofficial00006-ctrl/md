// cr: Abdul MD
// maker/gchat — ek file: metadata + code feature (gabungan se engine8/plugins/maker/gchat.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "gchat",
  "command": [
    "gchat",
    "gstatusbar",
    "statusbarmaker"
  ],
  "category": "maker",
  "desc": "banayein Image status bar Android (ghante, Signal, Battery) ke sath Text custom via API Cloud",
  "usage": ".gchat <teks> [--network 4G/5G/WIFI] [--signal 0-5] [--battery 0-100] [--charging true/false]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/gchat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gchat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "gchat",
    alias: ["gstatusbar", "statusbarmaker"],
    category: "maker",
    description: "Bana raha tasveer status bar Android (ghanta, Signal, Battery) ke sath text custom via API Cloud",
    usage: ".gchat <text> [--network 4G/5G/WIFI] [--signal 0-5] [--battery 0-100] [--charging true/false]",
    example: ".gchat Hai kak!\n.gchat Dobara free --network WIFI --signal 5 --battery 45 --charging true",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  const API_URL = "https://api-cloud.my.id/maker/gchat";
  
  const DEFAULTS = {
    network: "4G",
    signal: "4",
    battery: "80",
    charging: "false",
  };
  
  function parseArgs(args) {
    const options = { ...DEFAULTS };
    const textParts = [];
  
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      const flagMatch = arg.match(/^--(network|signal|battery|charging)$/i);
  
      if (flagMatch && args[i + 1] !== undefined) {
        options[flagMatch[1].toLowerCase()] = args[i + 1];
        i++;
      } else {
        textParts.push(arg);
      }
    }
  
    return { text: textParts.join(" ").trim(), options };
  }
  
  async function handler(m, { sock, args }) {
    const prefix = m.prefix;
    const command = m.command;
    const { text, options } = parseArgs(args || []);
  
    if (!text) {
      return m.reply(
        `💬 *Status Bar Chat Maker*\n\n` +
          `Banayein tasveer Notification chat ala status bar Android.\n\n` +
          `*Penggunaan:*\n` +
          `\`${prefix}${command} <text>\`\n\n` +
          `*Option izafi:*\n` +
          `> \`--network\` - 4G/5G/WIFI (default: ${DEFAULTS.network})\n` +
          `> \`--signal\` - 0-5 (default: ${DEFAULTS.signal})\n` +
          `> \`--battery\` - 0-100 (default: ${DEFAULTS.battery})\n` +
          `> \`--charging\` - true/false (default: ${DEFAULTS.charging})\n\n` +
          `*Contoh:*\n` +
          `> \`${prefix}${command} Hai kak!\`\n` +
          `> \`${prefix}${command} Dobara free --network WIFI --signal 5 --battery 45 --charging true\``
      );
    }
  
    await m.react("⏳");
  
    try {
      const { data } = await axios.get(API_URL, {
        params: {
          text,
          network: options.network,
          signal: options.signal,
          battery: options.battery,
          charging: options.charging,
          format: "json",
        },
        timeout: 30000,
        headers: { "User-Agent": "Mozilla/5.0" },
      });
  
      if (!data || !data.status || !data.result) {
        throw new Error("Response API ghalat hai");
      }
  
      const base64 = String(data.result).replace(/^data:image\/\w+;base64,/, "");
      const imageBuffer = Buffer.from(base64, "base64");
  
      await sock.sendMessage(m.chat, { image: imageBuffer, caption: `💬 ${text}` }, { quoted: m });
      await m.react("✅");
    } catch (error) {
      console.error("[GChat Error]:", error);
      await m.react("❌");
      await m.reply("❌ *FAILED*\n\n> " + (error.response?.data?.message || error.message));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
