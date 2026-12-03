// cr: Abdul MD
// rpg/rpg-setrpg — ek file: metadata + code feature (gabungan se engine2/plugins/rpg/rpg-setrpg.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "setrpg"
  ],
  "category": "rpg",
  "owner": false,
  "group": true,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature setrpg (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/rpg-setrpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rpg-setrpg.js'
  const __hmExports = {};
  let handler = async (m,{conn,args})=>{
  
  let user = global.db.data.users[m.sender]
  
  let type = (args[0]||'').toLowerCase()
  
  if(type !== 'Abdul MD')
  return conn.reply(m.chat,'Use karein:\n.setrpg Abdul MD',m)
  
  if(user.haimiya)
  return conn.reply(m.chat,'Aap pehle hi ban gaya Adventurer Abdul MD',m)
  
  user.haimiya = true
  
  conn.reply(m.chat,`
  🌸 *Abdul MD RPG* ❀
  
  Khush aamdeed Adventurer!
  
  Abhi aap sakta hai berburu monster ke sath:
  .huntanya
  `,m)
  
  }
  
  handler.help = ['setrpg']
  handler.tags = ['rpg']
  handler.command = /^(setrpg)$/i
  handler.group = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
