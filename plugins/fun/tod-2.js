// cr: Abdul MD
// fun/tod — ek file: metadata + code feature (gabungan se engine7/plugins/fun/tod.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "todgame",
  "command": [
    "todgame"
  ],
  "category": "fun",
  "desc": "Playing Truth or Dare saath Dost-Dost Group taur par instan!",
  "usage": ".tod",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/tod", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tod.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: ["tod", "spin", "putarbotol"],
    alias: ["todgame"],
    category: "fun",
    description: "Playing Truth or Dare saath dost-dost group taur par instan!",
    usage: ".tod",
    example: ".tod",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  const truths = [
    "Siapa orang terakhir yang kamu chat sebelum pesan ini?",
    "Kya secret Biggest jo abhi nahi kabhi aap batayein par koi bhi is Group mein?",
    "Agar aap diwajibkan Married ke sath galat ek Group Member ye, kaun jo hoga aap select karein? Tag orangnya!",
    "Pernahkah aap pasand karta hai koi shakhs is Group mein lekin nahi brave mengungkapkannya?",
    "Kya hal sab se memalukan jo kabhi Occurred padamu samne General?",
    "Batayein 3 hal jo sab se aap nafrat se khud khud.",
    "Agar Aap kar sakte hain wapas ke Period phir, momen memalukan kya jo chahte hain aap change karein?",
    "Kaun Ex terindahmu? Kyun putus?",
    "Pernahkah aap berbohong ke Parents ke liye bolos School/kuliah/Work? Batayein!",
    "Kya hal sab se konyol jo kabhi aap search karein mein history Google pencarianmu?",
    "Kaun member is Group mein jo menurutmu sab se mazedar, aur kaun jo sab se ngeselin?",
    "Kab aakhri baar aap rona aur kya alasannya?",
    "Kitna Amount Balance mein rekening/e-wallet aap abhi? Honest!",
    "Kya aap kabhi ketahuan stalking sosmed log? Kaun?",
    "Apa kebohongan terbesar yang pernah kamu ucapkan ke sahabatmu?"
  ];
  
  const dares = [
    "Kirim foto selfie kamu dengan gaya paling jelek sekarang juga ke grup!",
    "Send karein VN (Voice Note) gaana reff Song 'Balonku Maujood hai Panch' lekin tamam Letter vokalnya change kiya ja sakta hai toh 'O'.",
    "Chat Ex aap abhi, kaha 'Main abhi bhi pyaara', phir screenshot aur send karein Group mein ye!",
    "Use karein Profile Photo Face jelekmu dauran 1 jam full!",
    "Likhein status WhatsApp 'Main pyaara bohot sama [Tag 1 Group Member]' aur biarkan dauran 30 minute. SS Group mein!",
    "Send karein VN kaha 'Mewing mewing sigma skibidi' ke sath Tone serius Group mein.",
    "Spam 5 Sticker sab se absurd/nahi clear jo Aapke paas hai Group mein ye abhi.",
    "Tag galat ek Group Admin aur kaha 'Aap bura bohot aaj'.",
    "Change karein bio WhatsApp aap ban gaya 'Main badut ancol' dauran 1 Day.",
    "Send karein gombalan sab se maut ke member jo berlawanan Type is Group mein!",
    "Ke liye 1 Poetry alay ke bare mein Fried Chicken, bacakan ke zariye VN!",
    "Type karein 'Main ye asal mein alien' aur tag 3 log randomly is Group mein.",
    "Batayein Name lengkapmu ke sath Voice cheekh raha hai mein VN!",
    "Select karein galat ek Number randomly se kontakmu, chat 'P' sebanyak 10 baar, screenshot yahan!",
    "Jadikan foto profil bot ini sebagai foto profil WhatsApp kamu selama 30 menit."
  ];
  
  async function handler(m, { sock }) {
    try {
      const cmd = m.command.toLowerCase();
      if (cmd === "tod" || cmd === "spin" || cmd === "putarbotol") {
        const groupMetadata = await sock.groupMetadata(m.chat);
        const participants = groupMetadata.participants;
        const randomMember = participants[Math.floor(Math.random() * participants.length)];
        const targetJid = randomMember.jid;
        const isTruth = Math.random() > 0.5;
        let typeLabel = "";
        let challengeText = "";
  
        if (isTruth) {
          typeLabel = "🗣️ *TRUTH* 🗣️\n_(Zaroori answered ke sath bohot honest!)_";
          challengeText = truths[Math.floor(Math.random() * truths.length)];
        } else {
          typeLabel = "🔥 *DARE* 🔥\n_(Zaroori kiya jata hai, buktikan Group mein!)_";
          challengeText = dares[Math.floor(Math.random() * dares.length)];
        }
  
        let text = `🍾 *BOTTLE PLAYED!* 🍾\n\n`;
        text += `Bottle spinning tez beech mein-middle aap sab...\n`;
        text += `Perlahan putarannya melambat, aur stop menunjuk ko...\n\n`;
        text += `👉 @${targetJid.split('@')[0]} 👈\n\n`;
        text += `${typeLabel}\n\n`;
        text += `*Tantangan/Sawal:*\n👉 ${challengeText}`;
  
        return m.reply(text, { mentions: [targetJid] });
      }
    } catch (error) {
      console.error("[ToD Plugin Error]", error);
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
