// cr: Abdul MD
// tools/tools-delete — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-delete.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "d",
    "erase",
    "hps"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature hps (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-delete", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-delete.js'
  const __hmExports = {};
  const handler = async (m, { conn, command }) => {
    if (!m.quoted) throw 'Reply Message jo chahte hain deleted';
    try {
      let bilek = m.message.extendedTextMessage.contextInfo.participant;
      let banh = m.message.extendedTextMessage.contextInfo.stanzaId;
      return conn.sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: false, id: banh, participant: bilek } });
    } catch {
      return conn.sendMessage(m.chat, { delete: m.quoted.vM.key });
    }
  };
  
  handler.help = ['del', 'delete','d'];
  handler.tags = ['tools'];
  handler.command = /^(delete|del|hps|hapus|erase|d)$/i;
  handler.admin = false;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
