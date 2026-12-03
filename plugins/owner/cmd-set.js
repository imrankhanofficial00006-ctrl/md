// cr: Abdul MD
// _system/cmd-set — ek file: metadata + code feature (gabungan se engine6/plugins/_system/cmd-set.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "setcmd",
  "command": [
    "setcmd"
  ],
  "category": "owner",
  "desc": "Command setcmd",
  "usage": "setcmd <teks>",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/_system").split('\\').join('/')
module.exports = __hm.plugin("_system/cmd-set", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cmd-set.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  
  let handler = async (m, { text, usedPrefix, command }) => {
  	if (!m.quoted) throw `Sticker ko reply karein ke sath command *${usedPrefix + command}*`;
  	if (!m.quoted.fileSha256) throw 'SHA256 Hash Missing';
  	if (!text) throw `Penggunaan:\n${usedPrefix + command} <text>\n\nMisaal:\n${usedPrefix + command} tes`;
  	let sticker = db.data.sticker;
  	let hash = m.quoted.fileSha256;
  	if (sticker[hash] && sticker[hash].locked) throw 'Aap nahi rakhta hai Permission change karne ke liye Command Sticker ye';
  	sticker[hash] = {
  		text,
  		mentionedJid: m.mentionedJid,
  		creator: m.sender,
  		at: Date.now(),
  		locked: false,
  	};
  	m.reply(`Success!`);
  };
  
  handler.help = ['setcmd <teks>'];
  handler.tags = ['database'];
  handler.command = ['setcmd'];
  
  const __haimiya_default = handler;;
  
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
