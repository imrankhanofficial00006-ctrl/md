// cr: Abdul MD
// group/rulesgrup — ek file: metadata + code feature (gabungan se engine3/plugins/group/rulesgrup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "rulesgrup",
  "command": [
    "rulesgrup",
    "grouprules",
    "aturangrup",
    "grules"
  ],
  "category": "group",
  "desc": "Show kar raha hai rules aur Rule Group taur par Complete",
  "usage": ".rulesgrup",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/rulesgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rulesgrup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  
  const pluginConfig = {
      name: "rulesgrup",
      alias: ["grouprules", "aturangrup", "grules"],
      category: "group",
      description: "Show kar raha hai qawaneen aur qawaneen group taur par Complete",
      usage: ".rulesgrup",
      example: ".rulesgrup",
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true,
  }
  
  const DEFAULT_GROUP_RULES = `📜 *Qawaneen Group*
 
 Khush aamdeed Group mein ye! Taake suasana Fixed nyaman aur kondusif ke liye sab member, meherbani kar ke patuhi qawaneen-qawaneen neeche diye gaye ye ya.
 
 🔹 *ETIKA BERKOMUNIKASI*
 
 - Istemal karein *Language jo polite* aur aapas mein menghargai ek doosre se. Nahi maujood hai toleransi ke liye Quotes khurdura ya ujaran kebencian.
 - Forbidden kar raha hai *spam* paigham repeating-repeat, Included spam sticker, tasveer, aur awaz note taur par berlebihan.
 - Forbidden menyebarkan *Content SARA, pornografi, aur kekerasan* mein Shape kuch bhi.
 - Mat *menghina, membully, ya mempermalukan* member group baqi.
 
 🔹 *CONTENT Aur LINK*
 
 - Forbidden *Promo* Product, jasa, ya Account media sosial baghair Permission admin group.
 - Forbidden *menyebarkan link* kuch bhi baghair persetujuan admin, Included link group WhatsApp doosra.
 - Forbidden menyebarkan *News hoax* ya maloomat jo abhi nahi Verified kebenarannya.
 - Forbidden bhej raha *Document ya file mencurigakan* jo berpotensi mengandung virus.
 
 🔹 *USAGE BOT*
 
 - Istemal karein command bot *secukupnya*, mat spam command repeating-repeat.
 - *Patuhi instruksi admin* group kab sirf. Keputusan admin hai final.
 - Agar maujood hai Issue, deliver karein ke sath bilkul theek Admin ko, nahi hai Group mein.
 
 🔹 *KONSEKUENSI*
 
 - Violation halka mila *warning (warning)* se admin
 - Violation bhaari ya repeating hoga mein-*kick* se group
 - Admin berhak removing member kab sirf baghair Notice
 
 _Dengan join ho gaya Group mein ye, aap dianggap ho chuka menyetujui sab qawaneen upar._`
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const groupData = db.getGroup(m.chat) || {}
      const customRules = groupData.groupRules
      const rulesText = customRules || DEFAULT_GROUP_RULES
  
      const imageBuffer = getAssetBuffer("haimiya-rules")
  
      if (imageBuffer) {
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: rulesText,
          }, { quoted: m })
      } else {
          await m.reply(rulesText)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "DEFAULT_GROUP_RULES", { enumerable: true, get: () => DEFAULT_GROUP_RULES });
  return __hmExports
})
