// cr: Abdul MD
// religi/surah — ek file: metadata + code feature (gabungan se engine7/plugins/religi/surah.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "surah2",
  "command": [
    "surah2"
  ],
  "category": "islam",
  "desc": "Pencarian surah Complete ke sath Arab, bacaan, aur Meaning.",
  "usage": ".surah2 <nama/nomor>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/surah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/surah.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  const surahList = [
    "Al Fatihah", "Al Baqarah", "Ali Imran", "An Nisa", "Al Maidah", "Al Anam", "Al Araf", "Al Anfal", 
    "At Taubah", "Yunus", "Hud", "Yusuf", "Ar Rad", "Ibrahim", "Al Hijr", "An Nahl", "Al Isra", "Al Kahfi", 
    "Maryam", "Taha", "Al Anbiya", "Al Hajj", "Al Muminun", "An Nur", "Al Furqan", "Asy Syuara", "An Naml", 
    "Al Qasas", "Al Ankabut", "Ar Rum", "Luqman", "As Sajdah", "Al Ahzab", "Saba", "Fatir", "Yasin", "As Saffat", 
    "Sad", "Az Zumar", "Gafir", "Fussilat", "Asy Syura", "Az Zukhruf", "Ad Dukhan", "Al Jasiyah", "Al Ahqaf", 
    "Muhammad", "Al Fath", "Al Hujurat", "Qaf", "Az Zariyat", "At Tur", "An Najm", "Al Qamar", "Ar Rahman", 
    "Al Waqiah", "Al Hadid", "Al Mujadilah", "Al Hasyr", "Al Mumtahanah", "As Saff", "Al Jumuah", "Al Munafiqun", 
    "At Tagabun", "Al Talaq", "At Tahrim", "Al Mulk", "Al Qalam", "Al Haqqah", "Al Maarij", "Nuh", "Al Jinn", 
    "Al Muzzammil", "Al Muddassir", "Al Qiyamah", "Al Insan", "Al Mursalat", "An Naba", "An Naziat", "Abasa", 
    "At Takwir", "Al Infitar", "Al Mutaffifin", "Al-Insyiqaq", "Al Buruj", "At Tariq", "Al Ala", "Al-Gasyiyah", 
    "Al Fajr", "Al Balad", "Asy Syams", "Al Lail", "Ad Duha", "Asy Syarh", "At Tin", "Al Alaq", "Al Qadr", 
    "Al Bayyinah", "Al Zalzalah", "Al Adiyat", "Al Qariah", "At Takasur", "Al Asr", "Al Humazah", "Al Fil", 
    "Al Quraisy", "Al Maun", "Al Kausar", "Al Kafirun", "An Nasr", "Al Lahab", "Al Ikhlas", "Al Falaq", "An Nas"
  ];
  
  async function selectSurah(link) {
    let { data } = await axios.get(link);
    const $ = cheerio.load(data);
    const result = [];
    const isi = [];
    let surah = $("body > main > article > h1").text();
    let bismillah = $("body > main > article > p").text();
    
    $("body > main > article > ol > li:nth-child(n)").each((i, e) => {
      const arabic = $(e).find("p.arabic").text();
      const baca = $(e).find("p.translate").text();
      const arti = $(e).find("p.meaning").text();
      isi.push({
        arabic,
        baca,
        arti,
      });
    });
  
    result.push({ surah, bismillah }, isi);
    return result;
  }
  
  async function listSurah() {
    let { data } = await axios.get("https://litequran.net/");
    const $ = cheerio.load(data);
    const result = [];
    
    $("body > main > ol > li:nth-child(n)").each((i, e) => {
      const nameSurah = $(e).find("a").text();
      const link = "https://litequran.net/" + $(e).find("a").attr("href");
      result.push({
        link,
        nameSurah,
      });
    });
  
    return result;
  }
  
  async function getSurah(query) {
    let surahIndex;
  
    if (!isNaN(query)) {
      surahIndex = Number(query);
    } else {
      surahIndex = surahList.findIndex((s) => s.toLowerCase() === query.toLowerCase()) + 1;
    }
  
    if (surahIndex < 1 || surahIndex > surahList.length) {
      let listSurahText = surahList.map((s, i) => `${i + 1}. ${s}`).join("\n");
      return `*Number/Surah jo aap talash karein nahi maujood hai! Make sure karein sahi.*\n\n📜 *Neeche diye gaye list surah aur number urutnya:*\n\n${listSurahText}`;
    }
  
    const surahListData = await listSurah();
    const selectedSurah = surahListData[surahIndex - 1];
    const surahContent = await selectSurah(selectedSurah.link);
  
    let response = `*Surah ${surahContent[0].surah}*\n`;
    response += `\n${surahContent[0].bismillah}\n\n`;
    response += `📜 *Ayat-ayatnya ke taur par neeche diye gaye:*\n\n`;
  
    surahContent[1].forEach((ayah, index) => {
      response += `*𖦹 Ayat ${index + 1}:*\n`;
      response += ` ${ayah.arabic}\n`;
      
      response += ` ${ayah.baca}\n`;
      
      response += ` ${ayah.arti}\n\n`;
    });
  
    response += `\n🤲 *Umeed hai hum diberkahi ke sath Hint se ayat-ayat ye.*\n`;
  
    return response;
  }
  
  let handler = async (m, { text, sock }) => {
    if (!text) return m.reply("Daalein number ya naam surah jo chahte hain searched!");
  
    let surahData = await getSurah(text);
  
    sock.sendMessage(m.chat, { 
      image: { url: "https://files.catbox.moe/8prddw.jpg" }, 
      caption: surahData 
    }, { quoted: m });
  };
  
  
  const __hmDefault = handler;
  const pluginConfig = {
    name: 'surah2',
    alias: [],
    category: "islam",
    description: 'Talash surah Complete ke sath Arab, bacaan, aur Meaning.',
    usage: '.surah2 <naam/number>',
    example: '.surah2 <nama/nomor>',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
