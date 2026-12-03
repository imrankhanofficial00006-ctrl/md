// cr: Abdul MD
// owner/owner-fakemsg — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-fakemsg.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fakemsg"
  ],
  "category": "owner",
  "owner": false,
  "group": true,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature fakemsg (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-fakemsg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-fakemsg.js'
  const __hmExports = {};
  /**
  ╭───〔 ✦ Watermark ✦ 〕───╮
  ┃ 👤 Credit   : Abdul MD
  ┃ 🎨 Creator  : Abdul MD
  ┃ 🤖 Bot      : WhatsApp Bot
  ┃ 📞 WhatsApp : wa.me/628984646117
  ╰──────────────────────────╯
  **/
  
  const { delay } = require("@whiskeysockets/baileys");
  
  const handler = async (m, { conn, text }) => {
  	if (!m.quoted) {
  		return m.reply('Paigham ko reply karein jo chahte hain processed.');
  	}
  
  	if (!text) {
  		return m.reply('Text likhein pengganti.');
  	}
  
  	const stanzaId = m.quoted.id; //target stanza
  
  	try {
  		const tempId = await conn.relayMessage(
  			m.chat,
  			{
  				extendedTextMessage: {
  					text: '',
  					contextInfo: {
  						isGroupStatus: true,
  					},
  				},
  			},
  			{}
  		);
  
  		const tempId2 = await conn.relayMessage(
  			m.chat,
  			{
  				protocolMessage: {
  					key: {
  						jid: m.chat,
  						fromMe: true,
  						id: tempId,
  					},
  					type: 14,
  					editedMessage: {
  						extendedTextMessage: {
  							text,
  							contextInfo: {
  								isGroupStatus: false,
  							},
  						},
  					},
  				},
  			},
  			{
  				messageId: stanzaId,
  			}
  		);
  
  		await delay(100);
  
  		await Promise.allSettled([
  			conn.sendMessage(m.chat, {
  				delete: {
  					remoteJid: m.chat,
  					id: tempId,
  					fromMe: true,
  				},
  			}),
  			conn.sendMessage(m.chat, {
  				delete: {
  					remoteJid: m.chat,
  					id: tempId2,
  					fromMe: true,
  				},
  			}),
  		]);
  	} catch (e) {
  		console.error('[fakemsg]', e);
  		await m.reply('Error: ' + (e?.message || e));
  	}
  };
  
  handler.help = ['fakemsg'];
  handler.tags = ['owner'];
  handler.command = /^fakemsg$/i;
  handler.owner = false;
  handler.group = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
