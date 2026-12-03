// cr: Abdul MD
// rpg/rpg-Fruit — ek file: metadata + code feature (gabungan se engine2/plugins/rpg/rpg-Fruit.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "buah",
    "fruit",
    "listfruit",
    "listfruits"
  ],
  "category": "rpg",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature Fruit (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/rpg-buah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rpg-buah.js'
  const __hmExports = {};
  let handler = async (m, { usedPrefix }) => {
  	let user = global.db.data.users[m.sender];
  	let ini_txt = `[ *STORAGE FRUIT Aap* ]\n\n`;
  	ini_txt += `${user.pisang} Pisang\n`;
  	ini_txt += `${user.anggur} Anggur\n`;
  	ini_txt += `${user.mangga} Mangga\n`;
  	ini_txt += `${user.jeruk} Jeruk\n`;
  	ini_txt += `${user.apel} Apel\n\n`;
  	ini_txt += `Type karein *${usedPrefix}bechein* Ke liye Selling.`;
  	m.reply(ini_txt);
  };
  
  handler.help = ['listbuah'];
  handler.tags = ['rpg'];
  handler.command = /^((list)?(buah|fruits?))$/i;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
