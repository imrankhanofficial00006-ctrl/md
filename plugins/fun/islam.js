// cr: Abdul MD
// random/islam — ek file: metadata + code feature (gabungan se engine7/plugins/random/islam.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "q-islam",
  "command": [
    "q-islam"
  ],
  "category": "fun",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/random").split('\\').join('/')
module.exports = __hm.plugin("random/islam", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/islam.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fs = __hmDef(require("fs"));
  const moment = __hmDef(require("moment-timezone"));
  
  const pluginConfig = {
    name: "q-islam",
    alias: [],
    category: "fun",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock, prefix, __dirname, text, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
  let tag = `@${m.sender.replace(/@.+/, '')}`
    let mentionedJid = [m.sender]
  let name = conn.getName(m.sender)
  let flaaa2 = [
  'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=water-logo&script=water-logo&fontsize=90&doScale=true&scaleWidth=800&scaleHeight=500&fontsize=100&fillTextColor=%23000&shadowGlowColor=%23000&backgroundColor=%23000&text=',
  'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=crafts-logo&fontsize=90&doScale=true&scaleWidth=800&scaleHeight=500&text=',
  'https://flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=amped-logo&doScale=true&scaleWidth=800&scaleHeight=500&text=',
  'https://www6.flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=sketch-name&doScale=true&scaleWidth=800&scaleHeight=500&fontsize=100&fillTextType=1&fillTextPattern=Warning!&text=',
  'https://www6.flamingtext.com/net-fu/proxy_form.cgi?&imageoutput=true&script=sketch-name&doScale=true&scaleWidth=800&scaleHeight=500&fontsize=100&fillTextType=1&fillTextPattern=Warning!&fillColor1Color=%23f2aa4c&fillColor2Color=%23f2aa4c&fillColor3Color=%23f2aa4c&fillColor4Color=%23f2aa4c&fillColor5Color=%23f2aa4c&fillColor6Color=%23f2aa4c&fillColor7Color=%23f2aa4c&fillColor8Color=%23f2aa4c&fillColor9Color=%23f2aa4c&fillColor10Color=%23f2aa4c&fillOutlineColor=%23f2aa4c&fillOutline2Color=%23f2aa4c&backgroundColor=%23101820&text=']
  let islam = `${pickRandom(global.islam)}`
  let nth = `☰ ━━┉┉┈┈ *ISLAM* ┈┈┉┉━━ ☰`
  m.reply(nth + `\n` + islam)
  }
  handler.register = true
  
  function ucapan() {
    const time = moment.tz('Asia/Jakarta').format('HH')
    let res = "Shab Bakhair"
    if (time >= 4) {
      res = "Subah Bakhair"
    }
    if (time >= 10) {
      res = "Good Afternoon"
    }
    if (time >= 15) {
      res = "Good Evening"
    }
    if (time >= 18) {
      res = "Shab Bakhair"
    }
    return res
  }
  
  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)]
  }
  
  const more = String.fromCharCode(8206)
  const readMore = more.repeat(4001)
  
  global.islam = [
  'Segala sesuatu telah Allah takdirkan. - QS. Al Qamar : 49',
  'Aur sesungguhnya WO lah jo menjadikan log hasna aur rona. - QS. An Najm: 43',
  'Janganlah aap berduka goal, sesungguhnya Allah hamesha saath hum.- QS At-Taubah: 40',
  'Toh sesungguhnya saath difficulty wo maujood hai ease.QS Al Insyirah: 5',
  'Sesungguhnya Allah nahi hoga change Condition ek kaum tak wo log merubah Condition jo maujood hai par diri wo log khud. - Q.S. Ar Rad: 11',
  'Sesungguhnya Hum ho chuka menciptakan insaan ki shakal mein jo sebaik-baiknya. - QS At- Tin: 4',
  'Aur Hum jadikan aap berpasang-Partner. - QS. An-Naba: 8',
  'Toh mat bohot-baar membiarkan Life World ye memperdayakan aap. - QS. Fatir: 5',
  'Aur bersabarlah aap, sesungguhnya wada Allah hai sahi. - QS. Ar-Rum: 60',
  'Aur Item kaun jo bertakwa ko Allah, niscaya Allah menjadikan baginya ease mein urusannya. - Q.S At-Talaq: 4',
  'Allah nahi membebani koi shakhs balke ke mutabiq ke sath kesanggupannya. - QS. Al-Baqarah: 286',
  'Tidakkah wo menyadari ke sesungguhnya Allah dekh raha hai tamam perbuatannya?. - QS. Al-Alaq: 14',
  'Bersabarlah wahai Heart kelak hoga maujood hai koi shakhs jo aaya aur Ready menemani Remaining hidupmu mein ketaatan',
  'Diri hum khud jo sakta menentukan kya pyaar hum berbuah Gunah ataukah berbuah Sawab',
  'Khud jo asal mein hai kya jo aap karein mein waqt mein maujood hai log jo melihatmu',
  'Wada Allah nahi kabhi mengecewakan, aur agar aap abhi bhi meras mayoos shayad maujood hai galat wala ke sath imanmu',
  'Taste syukur nahi hoga aaya ko log jo nahi beriman aur nahi kabhi Pait bhar gaya',
  'Maaf karein main andai kya jo main likhein aur main share ke bare mein Science agama nahi ke mutabiq ke sath coberku aur kehidupanku jo asli',
  'Kebanyakan insaan zyada khush menyalahkan log doosra daripada menyalahkan diri khud',
  'Biarlah log dekh raha hai penampilah hum normal, lekin external normal mein Eye Allah',
  'Bersyukurlah agar mein penantianmu, kau Fixed gigih mein kesendirian, wajah matlab kau ho chuka memuliakan Road Allah',
  'Sharm hoga ek Issue wo ijazat lekin mat berlebihan wajah agar hum Yaqeen Pertolongan Allah wo sangatlah real',
  'Yakinlah ke maujood hai do’a jo lagatar dipanjatkan ko Allah jo nahi putus-putus se Parents hum agar hum hamesha ban gaya bacha jo sholeh aur sholehah',
  'Har roz main berusaha semaksimal shayad search kar raha hai rizki jo halal ke liye sakta menghalalkanmu',
  'Pyaar ho gaya ho sakta hai bohot menyakitkan agar hum nahi mampu ke liye mengendalikannya',
  ]
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
