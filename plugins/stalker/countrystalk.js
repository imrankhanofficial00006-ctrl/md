// cr: Abdul MD
// stalker/countrystalk — ek file: metadata + code feature (gabungan se engine3/plugins/stalker/countrystalk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "countrystalk",
  "command": [
    "countrystalk",
    "stalknegara",
    "infonegara"
  ],
  "category": "stalker",
  "desc": "search karein Info detail ke bare mein ek Country",
  "usage": ".country <nama negara>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/countrystalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/countrystalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
      name: "countrystalk",
      alias: ["stalknegara", "infonegara"],
      category: "stalker",
      description: "Talash kar raha maloomat detail ke bare mein ek Country",
      usage: ".country <naam negara>",
      example: ".country indonesia",
      cooldown: 5,
      energi: 1,
      isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      if (!text) {
          return m.reply(`🌍 Meherbani kar ke daalein naam Country!\nMisaal: \`${m.prefix}${m.command} indonesia\``);
      }
  
      await m.react("🕕");
  
      try {
          const query = encodeURIComponent(text.trim());
          const url = `https://api.neoxr.eu/api/country?q=${query}&apikey=${NEOXR_APIKEY}`;
          const response = await axios.get(url, { timeout: 30000 });
          const data = response.data;
  
          if (!data || !data.status || !data.data) {
              await m.react("❌");
              return m.reply(`Sorry, data Country ke liye "${text}" nahi mila.`);
          }
  
          const c = data.data;
          const name = c.names?.common || text;
          const officialName = c.names?.official || "-";
  
          const population = c.population ? c.population.toLocaleString('id-ID') : "-";
          const capitals = c.capitals && c.capitals.length > 0 ? c.capitals.map(cap => cap.name).join(", ") : "-";
          const currencies = c.currencies && c.currencies.length > 0 ? c.currencies.map(cur => `${cur.name} (${cur.symbol})`).join(", ") : "-";
          const languages = c.languages && c.languages.length > 0 ? c.languages.map(l => l.name).join(", ") : "-";
          const timezones = c.timezones && c.timezones.length > 0 ? c.timezones.join(", ") : "-";
  
          let txt = `🌍 *Maloomat COUNTRY: ${name.toUpperCase()}* 🌍\n\n`;
          txt += `🏢 *Ibukota:* ${capitals}\n`;
          txt += `📜 *Naam Official:* ${officialName}\n`;
          txt += `🗺️ *Region:* ${c.region || "-"} (${c.subregion || "-"})\n`;
          txt += `🗣️ *Language Official:* ${languages}\n`;
          txt += `👥 *Populasi:* ${population} jiwa\n`;
          txt += `💰 *Eye Paise:* ${currencies}\n`;
          txt += `🕰️ *Zona Waqt:* ${timezones}\n`;
          txt += `🚗 *Position Mengemudi:* ${c.cars?.driving_side || "-"}\n`;
  
          if (c.flag?.emoji) {
              txt += `\n*Bendera:* ${c.flag.emoji}`;
          }
  
          await m.react("✅");
  
          if (c.flag?.url_png) {
              await sock.sendMessage(m.chat, {
                  image: { url: c.flag.url_png },
                  caption: txt
              }, { quoted: m });
          } else {
              await m.reply(txt);
          }
  
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          console.error("[Country Plugin Error]", error);
          await m.react("☢");
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
