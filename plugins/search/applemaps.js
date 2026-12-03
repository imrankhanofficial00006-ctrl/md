// cr: Abdul MD
// talash/applemaps — ek file: metadata + code feature (gabungan se engine7/plugins/talash/applemaps.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "applemaps",
  "command": [
    "applemaps",
    "maps",
    "applemap",
    "carilokasi"
  ],
  "category": "search",
  "desc": "search karein Location aur detail jagah use kar raha hai Apple Maps",
  "usage": ".applemaps <nama_tempat/lokasi>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/applemaps", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/applemaps.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "applemaps",
    alias: ["maps", "applemap", "carilokasi"],
    category: "search",
    description: "Talash karein Location aur detail jagah use kar raha hai Apple Maps",
    usage: ".applemaps <nama_tempat/lokasi>",
    example: ".applemaps Indonesia",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
    if (!text) {
      return m.reply(`⚠️ *Format Ghalat*\n\nUsage:\n\`.applemaps <nama_tempat/lokasi>\`\n\nMisaal:\n\`.applemaps Monas Jakarta\``);
    }
  
    const query = text.trim();
    const apiKey = "4ZtwE"; // API Key se docs
    const apiUrl = `https://api.theresav.biz.id/search/applemaps?apikey=${apiKey}&q=${encodeURIComponent(query)}`;
  
    await m.react('⏳');
  
    try {
      const response = await fetch(apiUrl);
      const res = await response.json();
  
      if (!res.status || !res.result || !res.result.places || res.result.places.length === 0) {
        await m.react('❌');
        return m.reply(`❌ *Nakaam:* Location \`${query}\` nahi mila.`);
      }
  
      // Fetch kar raha hai data jagah pehla
      const place = res.result.places[0];
  
      // Format Category
      const categories = Array.isArray(place.categories) && place.categories.length > 0 
        ? place.categories.join(', ') 
        : '-';
  
      // Format Link Apple Maps & Google Maps ki bunyad par Koordinat
      const appleMapsUrl = `https://maps.apple.com/?q=${encodeURIComponent(place.name)}&ll=${place.latitude},${place.longitude}`;
      const googleMapsUrl = `https://www.google.com/maps?q=${place.latitude},${place.longitude}`;
  
      const captionText = 
        `🗺️ *APPLE MAPS Talash Nateeja* 🗺️\n\n` +
        `📍 *Naam Jagah:* ${place.name || query}\n` +
        `🏢 *Category:* ${categories}\n` +
        `🏠 *Address:* ${place.address || '-'}\n` +
        `🏙️ *City:* ${place.city || '-'}\n` +
        `🇮🇩 *Country:* ${place.country || '-'}\n\n` +
        `🌐 *Koordinat:* \`${place.latitude}, ${place.longitude}\`\n\n` +
        `🔗 *Apple Maps:* ${appleMapsUrl}\n` +
        `🔗 *Google Maps:* ${googleMapsUrl}`;
  
      // Check karein kya maujood hai Photo Location
      const firstPhoto = Array.isArray(place.photos) && place.photos.length > 0 ? place.photos[0].url : null;
  
      if (firstPhoto) {
        await sock.sendMessage(m.chat, {
          image: { url: firstPhoto },
          caption: captionText
        }, { quoted: m });
      } else {
        await sock.sendMessage(m.chat, { text: captionText }, { quoted: m });
      }
  
      await m.react('✅');
  
    } catch (err) {
      console.error('[APPLE MAPS ERROR]', err);
      await m.react('❌');
      await m.reply(`❌ *Occurred Error:* ${err.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
