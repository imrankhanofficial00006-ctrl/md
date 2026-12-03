// cr: Abdul MD
// info/info-totaluser — ek file: metadata + code feature (gabungan se engine2/plugins/info/info-totaluser.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "database"
  ],
  "category": "info",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature database (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/info-totaluser", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/info-totaluser.js'
  const __hmExports = {};
  let handler = async (m) => {
  	let totalreg = Object.keys(global.db.data.users).length;
  	let rtotalreg = Object.values(global.db.data.users).filter((user) => user.registered == true).length;
  	let kon = `乂 *U S E R*
      
  ╭╾• *Current Database ${totalreg} User*
  =
  ╰╾• *Currently Registered ${rtotalreg} User*`;
  	await m.reply(kon);
  };
  handler.help = ['totaluser'];
  handler.tags = ['info'];
  handler.command = /^(pengguna|(jumlah)?database|totaluser)$/i;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
