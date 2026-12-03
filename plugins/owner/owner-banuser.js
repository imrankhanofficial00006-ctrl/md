// cr: Abdul MD
// owner/owner-banuser — ek file: metadata + code feature (gabungan se engine6/plugins/owner/owner-banuser.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "banuser",
  "command": [
    "banuser"
  ],
  "category": "owner",
  "desc": "Command banuser",
  "usage": "ban",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-banuser", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-banuser.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  
  let handler = async (m, { text }) => {
  	if (!text) throw 'Who wants to be banned?';
  	let who;
  	if (m.isGroup) who = m.mentionedJid[0];
  	else who = m.chat;
  	if (!who) throw 'Tag??';
  	global.db.data.users[who].banned = true;
  	m.reply('Kamyab!');
  };
  handler.help = ['ban'];
  handler.tags = ['owner'];
  handler.command = /^ban(user)?$/i;
  handler.owner = true;
  
  const __haimiya_default = handler;;
  
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
