// cr: Abdul MD
// economy/xp-unregister — ek file: metadata + code feature (gabungan se engine6/plugins/economy/xp-unregister.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "unregister",
  "command": [
    "unregister"
  ],
  "category": "rpg",
  "desc": "Command unregister",
  "usage": "unreg",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/economy").split('\\').join('/')
module.exports = __hm.plugin("economy/xp-unregister", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/xp-unregister.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  
  let handler = async function (m, { args }) {
  	let user = global.db.data.users[m.sender];
  
  	if (!user.registered) {
  		return m.reply('Aap abhi nahi Registered.');
  	}
  
  	if (!args[0]) {
  		return m.reply(
  `⚠️ *Confirm Unregister*
 
 Type karein:
 .unreg yes
 
 ke liye continue kar raha hai unregister.`
  		);
  	}
  
  	if (args[0].toLowerCase() !== 'yes') {
  		return m.reply('Cancel unregister.');
  	}
  
  	user.registered = false;
  	user.name = '';
  	user.age = 0;
  
  	m.reply('```Kamyab Unregister ✅```');
  };
  
  handler.help = ['unreg'];
  handler.tags = ['xp'];
  handler.command = /^unreg(ister)?$/i;
  handler.register = true;
  
  const __haimiya_default = handler;;
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
