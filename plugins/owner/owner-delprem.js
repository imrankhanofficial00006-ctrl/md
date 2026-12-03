// cr: Abdul MD
// owner/owner-delprem — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-delprem.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "delpremuser"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature delpremuser (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-delprem", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-delprem.js'
  const __hmExports = {};
  let handler = async (m, { conn, text }) => {
    let who;
  
    if (m.quoted) {
      // Paigham ko reply karein
      who = m.quoted.sender;
    } else if (m.mentionedJid && m.mentionedJid.length) {
      // Tag user
      who = m.mentionedJid[0];
    } else if (text) {
      // Number Phone
      let phone = text.replace(/\D/g, '');
      if (!phone) throw 'Meherbani kar ke Number likhein jo valid.';
      who = phone + '@s.whatsapp.net';
    } else {
      throw `Istemal karein ghalat ek Method neeche diye gaye:
 
 • .delprem @tag
  • .delprem 628xxxxxxxxxx
 • Paigham ko reply karein user phir type karein .delprem`;
    }
  
    let users = global.db.data.users;
  
    if (!users[who]) throw 'User nahi mila database mein.';
  
    users[who].premium = false;
    users[who].premiumTime = 0;
  
    conn.reply(
      m.chat,
      `✅ Kamyab delete kar raha status premium se @${
        who.split('@')[0]
      }`,
      m,
      {
        mentions: [who]
      }
    );
  };
  
  handler.help = ['delprem'];
  handler.tags = ['owner'];
  handler.command = /^delprem(user)?$/i;
  handler.owner = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
