// cr: Abdul MD
// rpg/rpg-buyatm — ek file: metadata + code feature (gabungan se engine2/plugins/rpg/rpg-buyatm.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "buyatm"
  ],
  "category": "rpg",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature buyatm (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/rpg-buyatm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rpg-buyatm.js'
  const __hmExports = {};
  let handler = async (m, { conn }) => {
    let user = global.db.data.users[m.sender]
  
    if (user.atm) {
      return conn.reply(
        m.chat,
        '🌸 Aap pehle hi rakhta hai ATM.',
        m
      )
    }
  
    const harga = 50000
  
    if (user.money < harga) {
      return conn.reply(
        m.chat,
        `🌸 Paise aap kam.\n\n💰 Qeemat ATM: ${harga}`,
        m
      )
    }
  
    user.money -= harga
    user.atm = true
    user.bank = 0
    user.fullatm = 1000
  
    conn.reply(
      m.chat,
      `
 🌸 *Abdul MD ATM PURCHASE* ❀
 
 ╭──〔 ATM Kamyab BOUGHT 〕──╮
 │ 💳 ATM : On
 │ 💰 Qeemat : ${harga}
 │ 🏦 Capacity : 1000
 ╰────────────────────╯
 `.trim(),
      m
    )
  }
  
  handler.help = ['buyatm']
  handler.tags = ['rpg']
  handler.command = /^buyatm$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
