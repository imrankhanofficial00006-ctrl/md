// cr: Abdul MD
// ai/ai-muslimai — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-muslimai.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "muslim-ai"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature muslim-ai (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-muslimai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-muslimai.js'
  const __hmExports = {};
  let oota = async (m, {
      conn,
      text
  }) => {
      try {
          const res = await fetch(`https://api.ootaizumi.web.id/ai/muslim-ai?text=${text ? text : "assalamualaikum"}`);
  
          const response = await res.json();
          if (!response?.message) return m.reply("❌ Gomene gada response paigham!");
  
          m.reply(response?.message);
      } catch (e) {
          m.reply("❌ Gomene Error Shayad lu kebanyakan request!");
      }
  }
  
  oota.help = oota.command = ["muslim-ai"]
  oota.tags = ["ai"];
  
  const __hmDefault = oota
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
