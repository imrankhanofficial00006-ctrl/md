// cr: Abdul MD
// talash/carisinyal — ek file: metadata + code feature (gabungan se engine3/plugins/talash/carisinyal.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "spekhp",
  "command": [
    "spekhp",
    "spek",
    "spesifikasi"
  ],
  "category": "search",
  "desc": "search karein spesifikasi Complete smartphone se Carisinyal.",
  "usage": ".spekhp <nama hp>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/carisinyal", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/carisinyal.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  const pluginConfig = {
      name: 'spekhp',
      alias: ['spek', 'spesifikasi'],
      category: 'search',
      description: 'Talash kar raha spesifikasi Complete smartphone se Carisinyal.',
      usage: '.spekhp <naam hp>',
      example: '.spekhp oppo a3s',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  };
  
  async function request(url) {
      const { data } = await axios.get(url, {
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
      });
      return data;
  }
  
  async function search(keyword) {
      const html = await request(`https://carisinyal.com/?s=${encodeURIComponent(keyword)}`);
      const $ = cheerio.load(html);
      const result = [];
  
      $(".oxy-post").each((_, el) => {
          const title = $(el).find(".oxy-post-title").text().trim();
          if (!title) return;
  
          result.push({
              title,
              type: $(el).find(".oxy-post-meta").text().trim(),
              url: $(el).find(".oxy-post-title").attr("href")
          });
      });
  
      return result;
  }
  
  async function detail(url) {
      const html = await request(url);
      const $ = cheerio.load(html);
      const specs = {};
  
      $("table.box-info tr.box-Row").each((_, el) => {
          const key = $(el).find("td.kolom-satu").text().trim();
          const value = $(el).find("td.kolom-dua").text().trim();
          if (key && value) specs[key] = value;
      });
  
      const get = (...keys) => {
          for (const key of keys) if (specs[key]) return specs[key];
          return null;
      };
  
      return {
          status: true,
          title: $("h1").first().text().trim(),
          image: $('meta[property="og:image"]').attr("content") || null,
          description: $('meta[name="description"]').attr("content") || "",
          release: get("Rilis"),
          network: get("Network"),
          display: {
              type: get("Type"),
              size: get("Size"),
              resolution: get("Resolusi"),
              refreshRate: get("Refresh Rate"),
              ratio: get("Ratio"),
              density: get("Kerapatan"),
              protection: get("Proteksi")
          },
          performance: {
              chipset: get("Chipset"),
              cpu: get("CPU"),
              gpu: get("GPU"),
              ram: get("RAM"),
              ramType: get("Type RAM"),
              storage: get("Memory Internal"),
              storageType: get("Type Memory"),
              external: get("Memory Eksternal")
          },
          battery: {
              capacity: get("Capacity"),
              charging: get("Power Pengisian"),
              wireless: get("Wireless Charging"),
              reverse: get("Reverse Charging"),
              reverseWireless: get("Reverse Wireless Charging"),
              bypass: get("Bypass Charging")
          },
          camera: {
              total: get("Amount Camera"),
              configuration: get("Config"),
              features: get("Feature"),
              video: get("Resolusi Video")
          },
          connectivity: {
              wlan: get("WLAN"),
              bluetooth: get("Bluetooth"),
              infrared: get("Infrared"),
              nfc: get("NFC"),
              gps: get("GPS"),
              usb: get("USB")
          },
          system: {
              os: get("OS (Waqt Rilis)"),
              update: get("Jaminan Update")
          },
          body: {
              dimensions: get("Dimensi"),
              weight: get("Bhaari"),
              resistance: get("Ketahanan"),
              sim: get("SIM Card"),
              esim: get("eSIM"),
              colors: get("Color")
          },
          sensors: get("Sensor"),
          audio: {
              jack: get("Jack 3.5mm"),
              features: get("Feature Baqi")
          },
          specs
      };
  }
  
  async function handler(m, { sock, text }) {
      if (!text) {
          return m.reply(
              `📱 *Feature Talash SPESIFIKASI HP*\n\n` +
              `Feature ye membantumu talash kar raha spesifikasi Complete se ek *smartphone* use kar raha hai *database* Trusted se Carisinyal.\n\n` +
              `*USE KARNE KA TAREEQA:*\n` +
              `- Type karein \`${m.prefix}spekhp <naam hp>\`\n` +
              `- Misaal: \`${m.prefix}spekhp oppo a3s\`\n\n` +
              `_Sistem hoga khud-ba-khud talash kar raha Mobile Phone jo sab se ke mutabiq ke sath Word kuncimu aur show kar raha hai details spesifikasinya Complete ke sath gambarnya!_`
          );
      }
  
      try {
          await m.react('🕕');
          const results = await search(text);
  
          if (!results || results.length === 0) {
              await m.react('❌');
              return m.reply(`❌ *Nahi Mila*\n\nSorry, System nahi sakta hai find kiya Mobile Phone ke sath Word key *${text}*. Cobalah use kar raha hai naam Brand ya seri jo zyada spesifik.`);
          }
  
          const phone = results.find(r => (r.type || "").toLowerCase().includes("ponsel")) || results[0];
  
          const data = await detail(phone.url);
  
          let caption = `📱 *SPESIFIKASI ${data.title.toUpperCase()}*\n\n`;
          if (data.release) caption += `📅 *Rilis:* ${data.release}\n`;
          if (data.network) caption += `📶 *Network:* ${data.network}\n`;
          caption += `\n`;
  
          caption += `🖥️ *SCREEN*\n`;
          if (data.display.type) caption += `- *Type:* ${data.display.type}\n`;
          if (data.display.size) caption += `- *Size:* ${data.display.size}\n`;
          if (data.display.resolution) caption += `- *Resolusi:* ${data.display.resolution}\n`;
          if (data.display.refreshRate) caption += `- *Refresh Rate:* ${data.display.refreshRate}\n`;
          caption += `\n`;
  
          caption += `⚙️ *PERFORMA & MEMORY*\n`;
          if (data.performance.chipset) caption += `- *Chipset:* ${data.performance.chipset}\n`;
          if (data.performance.cpu) caption += `- *CPU:* ${data.performance.cpu}\n`;
          if (data.performance.gpu) caption += `- *GPU:* ${data.performance.gpu}\n`;
          if (data.performance.ram) caption += `- *RAM:* ${data.performance.ram}\n`;
          if (data.performance.storage) caption += `- *Storage:* ${data.performance.storage}\n`;
          caption += `\n`;
  
          caption += `📸 *CAMERA Bunyadi*\n`;
          if (data.camera.total) caption += `- *Amount:* ${data.camera.total}\n`;
          if (data.camera.configuration) caption += `- *Config:* ${data.camera.configuration}\n`;
          if (data.camera.video) caption += `- *Video:* ${data.camera.video}\n`;
          caption += `\n`;
  
          caption += `🔋 *BATTERY*\n`;
          if (data.battery.capacity) caption += `- *Capacity:* ${data.battery.capacity}\n`;
          if (data.battery.charging) caption += `- *Charging:* ${data.battery.charging}\n`;
          caption += `\n`;
  
          caption += `📡 *KONEKTIVITAS & BAQI*\n`;
          if (data.system.os) caption += `- *OS Waqt Rilis:* ${data.system.os}\n`;
          if (data.connectivity.nfc) caption += `- *NFC:* ${data.connectivity.nfc}\n`;
          if (data.audio.jack) caption += `- *Audio Jack:* ${data.audio.jack}\n`;
          if (data.sensors) caption += `- *Sensor:* ${data.sensors}\n`;
  
          caption += `\n🔗 *Source:* Carisinyal`;
  
          if (data.image) {
              await sock.sendMessage(m.chat, { image: { url: data.image }, caption: caption }, { quoted: m });
          } else {
              await m.reply(caption);
          }
          await m.react('✅');
  
      } catch (e) {
          console.error(e);
          await m.react('❌');
          m.reply(`❌ *Nakaam FETCH KAR RAHA HAI DATA*\n\nSorry, System experiencing Issue waqt trying fetch kar raha hai data se *Carisinyal*. Meherbani kar ke dobara koshish karein baad mein.`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
