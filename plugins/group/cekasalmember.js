// cr: Abdul MD
// group/cekasalmember — ek file: metadata + code feature (gabungan se engine7/plugins/group/cekasalmember.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cekasalmember",
  "command": [
    "cekasalmember"
  ],
  "category": "group",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/cekasalmember", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekasalmember.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "cekasalmember",
    alias: [],
    category: "group",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  const handler = async (m, { conn, mess }) => {
    if (!m.isGroup) return m.reply(mess.group);
  
    const participants = await conn.groupMetadata(m.chat).then(res => res.participants);
  
    let countIndonesia = 0;
    let countMalaysia = 0;
    let countUSA = 0;
    let countOther = 0;
  
    for (const p of participants) {
      const phone = p.id.split('@')[0];
      if (phone.startsWith("62")) countIndonesia++;
      else if (phone.startsWith("60")) countMalaysia++;
      else if (phone.startsWith("1")) countUSA++;
      else countOther++;
    }
  
    const msg = `Amount Member Group Ki bunyad par Country:
 
 • Indonesia: ${countIndonesia} 🇮🇩
  • Malaysia: ${countMalaysia} 🇲🇾
  • USA: ${countUSA} 🇺🇸
 • Baqi: ${countOther} 🌍`;
  
    m.reply(msg);
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
