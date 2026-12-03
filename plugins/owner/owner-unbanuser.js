// cr: Abdul MD
// owner/owner-unbanuser — ek file: metadata + code feature (gabungan se engine6/plugins/owner/owner-unbanuser.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "unbanuser",
  "command": [
    "unbanuser"
  ],
  "category": "owner",
  "desc": "Command unbanuser",
  "usage": "unban",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-unbanuser", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-unbanuser.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  
  let handler = async (m, { text }) => {
  	if (!text) throw 'Who wants to be banned?';
  	let who;
  	if (m.isGroup) who = m.mentionedJid[0];
  	else who = m.chat;
  	if (!who) throw 'Tag??';
  	global.db.data.users[who].banned = false;
  	m.reply('Kamyab!');
  };
  handler.help = ['unban'];
  handler.tags = ['owner'];
  handler.command = /^unban(user)?$/i;
  handler.owner = true;
  
  const __haimiya_default = handler;;
  
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
