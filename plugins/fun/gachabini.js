// cr: Abdul MD
// fun/gachabini — ek file: metadata + code feature (gabungan se engine7/plugins/fun/gachabini.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gachabini",
  "command": [
    "gachabini"
  ],
  "category": "fun",
  "desc": "Gacha bini waifu random 300+ Character",
  "usage": ".gachabini",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/gachabini", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gachabini.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: "gachabini",
      category: "fun",
      description: "Gacha bini waifu random 300+ Character",
      usage: ".gachabini",
      isEnabled: true
  }
  
  let cachedThumb = null
  try {
  
  const thumbPath = path.join(process.cwd(),"assets","images","haimiya-gachabini.jpg")
  
  if(fs.existsSync(thumbPath)){
  cachedThumb = fs.readFileSync(thumbPath)
  }
  
  } catch(e){
  console.log(e)
  }
  
  const waifuList = [
  
  "Abdul MD","Rem","Ram","Emilia","Satella","Echidna","Beatrice","Priscilla","Crusch",
  "Kurisu Makise","Mayuri Shiina","Suzuha Amane",
  "Mikasa Ackerman","Annie Leonhart","Historia Reiss","Sasha Blouse","Pieck Finger",
  "Hinata Hyuga","Sakura Haruno","Ino Yamanaka","Tsunade","Kushina Uzumaki",
  "Asuna Yuuki","Sinon","Leafa","Alice Zuberg",
  "Rias Gremory","Akeno Himejima","Koneko Toujou","Asia Argento","Xenovia",
  "Yor Forger","Abdul MD Forger","Fiona Frost",
  "Mitsuri Kanroji","Shinobu Kocho","Kanao Tsuyuri","Nezuko Kamado","Daki",
  "Power","Makima","Himeno","Kobeni","Reze",
  "Abdul MD Shinomiya","Chika Fujiwara","Ai Hayasaka","Miko Iino",
  "Ichika Nakano","Nino Nakano","Miku Nakano","Yotsuba Nakano","Itsuki Nakano",
  "Mai Sakurajima","Tomoe Koga","Rio Futaba",
  "Lucy Heartfilia","Erza Scarlet","Juvia Lockser","Mirajane Strauss",
  "Taiga Aisaka","Minori Kushieda","Ami Kawashima",
  "Marin Kitagawa","Sajuna Inui","Shinju Inui",
  "Shikimori","Izumi's Mom",
  "Nagatoro","Gamo","Yoshi","Sakura Nagatoro",
  "Uzaki Hana","Tsuki Uzaki",
  "Nazuna Nanakusa","Akira Asai",
  "Frieren","Fern","Serie","Ubel",
  "Maomao","Gyokuyou",
  "Ai Abdul MD","Kana Arima","Akane Kurokawa","Ruby Abdul MD","Memcho",
  "Raphtalia","Filo","Melty",
  "Roxy Migurdia","Sylphiette","Eris Boreas",
  "Aqua","Darkness","Megumin",
  "Hestia","Ais Wallenstein",
  "Holo",
  "Tohru","Kanna Kamui","Lucoa","Elma",
  "Mikoto Misaka","Misaki Shokuhou","Kuroko Shirai",
  "Yukino Yukinoshita","Yui Yuigahama","Iroha Isshiki","Shizuka Hiratsuka",
  "Rikka Takarada","Akane Shinjo",
  "Rukia Kuchiki","Orihime Inoue","Yoruichi",
  "Boa Hancock","Nami","Robin","Vivi","Yamato","Uta",
  "Bulma","Android 18","Videl",
  "Esdeath","Akame","Chelsea","Mine","Leone",
  "Shinoa Hiiragi","Krul Tepes",
  "Illyasviel","Saber","Rin Tohsaka","Sakura Matou",
  "Yuno Gasai","Yuki Amano's Mom",
  "Medusa Gorgon",
  "Albedo","Shalltear","Aura Bella Fiora",
  "Delta","Alpha","Beta","Gamma","Epsilon","Zeta",
  "Chisato Nishikigi","Takina Inoue",
  "Rebecca (Cyberpunk)","Lucy (Cyberpunk)",
  "Anju Emma","Lena (86)",
  "Vladilena Milize",
  "Vivy",
  "Shiraori",
  "Anisphia Wynn Palletia","Euphyllia Magenta",
  "Akari Watanabe",
  "Abdul MD","Yuki Suou",
  "Aharen Reina",
  "Tomoko Kuroki",
  "Menma",
  "Haruhi Suzumiya",
  "Misato Katsuragi","Asuka Langley","Rei Ayanami",
  "Matoi Ryuko","Satsuki Kiryuin",
  "Akari Mizunashi",
  "Chika Takami","Riko Sakurauchi",
  "Honoka Kosaka","Kotori Minami","Umi Sonoda",
  "Nico Yazawa","Maki Nishikino","Eli Ayase",
  "Hanayo Koizumi","Nozomi Tojo","Rin Hoshizora"
  
  ]
  
  async function handler(m,{ sock }){
  
  const name = m.pushName || "Darling"
  const waifu = waifuList[Math.floor(Math.random() * waifuList.length)]
  const love = Math.floor(Math.random() * 101)
  
  const statusList = [
  "💖 Cinta Sejati",
  "💘 Partner Serasi",
  "💕 Soulmate Anime",
  "💞 Relationship Goals",
  "💓 Bucin Max",
  "💔 Hubungan Toxic 🗿"
  ]
  
  const status = statusList[Math.floor(Math.random()*statusList.length)]
  
  const responses = [
  
  `╔═══『 💍 *GACHA BINI* 』═══╗
 ┃
 ┃ 👤 Husband : *${name}*
 ┃ 👰 Wife : *${waifu}*
  ┃
  ┃ 💖 Love Meter : *${love}%*
  ┃ 📊 Status : *${status}*
 ┃
 ┃ Omedetou upar Wedding aap sab!
 ┃ Umeed hai langgeng selamanya ❤️
 ┃
 ╚════════════════════╝`,
  
  `┏━━━〔 👰 *WAIFU FOUND* 〕━━━┓
 ┃
 ┃ 🎉 Mubarak!!
 ┃
 ┃ 👤 *${name}*
  ┃ ❤️ *${waifu}*
  ┃
  ┃ 💘 Kecocokan : *${love}%*
  ┃ 📊 Status : *${status}*
  ┃
  ┃ Mat disia-siakan ya 😉
  ┃
  ┗━━━━━━━━━━━━━━━━━━┛`,
  
  `╭────〔 💞 *MATCHMAKING* 〕────╮
  │
  │ 👤 Player : *${name}*
  │ 💖 Waifu : *${waifu}*
  │
  │ 💓 Love Level : *${love}%*
  │ 📊 Status : *${status}*
 │
 │ System ho chuka menjodohkan aap sab
 │ taur par random 🗿
 │
 ╰────────────────────╯`
  
  ]
  
  const reply = responses[Math.floor(Math.random()*responses.length)]
  
  await sock.sendMessage(m.chat,{
  image: cachedThumb,
  caption: reply
  },{quoted:m})
  
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
