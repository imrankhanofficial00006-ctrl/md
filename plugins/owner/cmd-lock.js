// cr: Abdul MD
// _system/cmd-lock — ek file: metadata + code feature (gabungan se engine6/plugins/_system/cmd-lock.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "unlockcmd",
  "command": [
    "unlockcmd"
  ],
  "category": "owner",
  "desc": "Command unlockcmd",
  "usage": "un",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/_system").split('\\').join('/')
module.exports = __hm.plugin("_system/cmd-lock", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cmd-lock.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  
  let handler = async (m, { command }) => {
  	if (!m.quoted) throw 'Tag Message!';
  	if (!m.quoted.fileSha256) throw 'SHA256 Hash Missing';
  	let sticker = db.data.sticker;
  	let hash = m.quoted.fileSha256;
  	if (!(hash in sticker)) throw 'Hash not found in database';
  	sticker[hash].locked = !/^un/i.test(command);
  	m.reply('Done!');
  };
  handler.help = ['un', ''].map((v) => v + 'lockcmd');
  handler.tags = ['database'];
  handler.command = /^(un)?lockcmd$/i;
  
  const __haimiya_default = handler;;
  
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
