// cr: Abdul MD
// tools/weather2 — ek file: metadata + code feature (gabungan se engine8/plugins/tools/weather2.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "weather2",
  "command": [
    "weather2",
    "cuaca2",
    "forecast"
  ],
  "category": "tools",
  "desc": "Perkiraan Weather 5 din aage mein Shape carousel",
  "usage": ".weather2 <kota>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/weather2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/weather2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const HaimiyaBuilder = __hmDef(require("../../lib/MessageBuilder.js"));
  const { Button, Carousel } = HaimiyaBuilder;
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.e8.js");
  
  const pluginConfig = {
    name: "weather2",
    alias: ["cuaca2", "forecast"],
    category: "tools",
    description: "Perkiraan Weather 5 din aage mein Shape carousel",
    usage: ".weather2 <kota>",
    example: ".weather2 Jakarta",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  const FORECAST_DAYS = 5;
  
  const WEATHER_CODE = {
    0: ["Cerah", "01d"],
    1: ["Cerah berawan sebagian", "02d"],
    2: ["Berawan sebagian", "03d"],
    3: ["Mendung", "04d"],
    45: ["Berkabut", "50d"],
    48: ["Kabut beku", "50d"],
    51: ["Gerimis ringan", "09d"],
    53: ["Gerimis sedang", "09d"],
    55: ["Gerimis lebat", "09d"],
    61: ["Hujan ringan", "10d"],
    63: ["Hujan sedang", "10d"],
    65: ["Hujan lebat", "10d"],
    71: ["Salju ringan", "13d"],
    73: ["Salju sedang", "13d"],
    75: ["Salju lebat", "13d"],
    80: ["Hujan lokal ringan", "09d"],
    81: ["Hujan lokal sedang", "09d"],
    82: ["Hujan lokal lebat", "11d"],
    95: ["Badai petir", "11d"],
    96: ["Badai petir dengan hujan es ringan", "11d"],
    99: ["Badai petir dengan hujan es lebat", "11d"],
  };
  
  function describeCode(code) {
    return WEATHER_CODE[code] || ["Tidak diketahui", "01d"];
  }
  
  function iconUrl(code) {
    return `https://openweathermap.org/img/wn/${code}@2x.png`;
  }
  
  async function handler(m, { sock }) {
    const query = m.text?.trim();
    if (!query) {
      return m.reply(`WEATHER FORECAST\n\nMisaal:\n${m.prefix}weather2 Jakarta`);
    }
    m.react("🕕");
  
    try {
      
      const geo = await f(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=id&format=json`,
      );
      const place = geo?.results?.[0];
  
      if (!place) {
        m.react("❌");
        return m.reply("Location nahi mila. Koshish karein naam City doosra.");
      }
  
      const w = await f(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max` +
        `&forecast_days=${FORECAST_DAYS}&timezone=auto`,
      );
  
      const daily = w?.daily;
      if (!daily?.time?.length) throw new Error("Data Weather nahi Available se server.");
  
      const locationLabel = [place.name, place.admin1, place.country]
        .filter(Boolean)
        .join(", ");
  
      const carousel = new Carousel(sock)
        .setBody(`Perkiraan Weather 5 din: ${locationLabel}`)
        .setFooter("Swipe ke liye dekhein Day agla / Next");
  
      for (let i = 0; i < daily.time.length; i++) {
        const [desc, icon] = describeCode(daily.weather_code[i]);
        const dateLabel = new Date(daily.time[i]).toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
  
        const card = await new Button(sock)
          .setTitle(dateLabel)
          .setBody(
            `${desc}\n` +
            `Suhu: ${daily.temperature_2m_min[i]}°C - ${daily.temperature_2m_max[i]}°C\n` +
            `Curah Rain: ${daily.precipitation_sum[i]} mm\n` +
            `Wind Max: ${daily.wind_speed_10m_max[i]} km/j`,
          )
          .setFooter(locationLabel)
          .setImage(iconUrl(icon))
          .toCard();
  
        carousel.addCard(card);
      }
  
      await carousel.send(m.chat, { quoted: m });
      m.react("✅");
    } catch (err) {
      console.error("[Weather2] Error:", err.message);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
