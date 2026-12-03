// cr: Abdul MD
// fun/fun-cektt — ek file: metadata + code feature (gabungan se engine2/plugins/fun/fun-cektt.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekpentil"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekpentil (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/fun-cektt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fun-cektt.js'
  const __hmExports = {};
  let handler = async (m, { conn, command, text }) => {
  	
      if (!text) return conn.reply(m.chat, '• *Example :* .cektt elaina', m)
  	
    conn.reply(m.chat, `
  ╭━━━━°「 *TT nya ${text}* 」°
  ┃
  ┊• Naam : ${text}
  ┃• TT : ${pickRandom(['Putih','Black','White mulus','Hytam bohot','Karatan ☠️'])}
  ┊• Pentil : ${pickRandom(['Hytam','Pink','chota','Perfect'])}
 ┃• Size : ${pickRandom(['Tepos','Spek Rice KFC','Tobrut','32','34','36'])}
  ╰═┅═━––––––๑
  `.trim(), m)
  }
  handler.help = ['cektt *<name>*']
  handler.tags = ['fun']
  handler.command = /^cekpentil|cektt/i
  
  handler.register = true
  
  const __hmDefault = handler
  
  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)]
  }
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
