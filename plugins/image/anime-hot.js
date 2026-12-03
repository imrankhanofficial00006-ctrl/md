// cr: Abdul MD
// image/anime-hot — satu file: metadata + kode feature (gabungan se engine6/plugins/image/anime-hot.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "animehot",
  "command": [
    "animehot",
    "hotanime"
  ],
  "category": "image",
  "desc": "Command animehot",
  "usage": "animehot",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/image").split('\\').join('/')
module.exports = __hm.plugin("image/anime-hot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anime-hot.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  
  /**
   * Creator : Abdul MD
   * 
   * note : don't claim this code
   */
  
  let handler = async (m, { conn, sock, reply }) => {
  	const client = conn || sock
  	const doReply = typeof reply === 'function' ? reply : typeof m.reply === 'function' ? m.reply.bind(m) : (txt) => client.sendMessage(m.chat, { text: txt }, { quoted: m })
  
  	try {
  		if (typeof global.react === 'function') {
  			await global.react(client, m, 'loading')
  		} else if (client.sendMessage) {
  			await client.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
  		}
  
  		const url = global.API('kyzz', '/api/image/anime-hot', {}, 'apikey')
  		await client.sendMessage(m.chat, {
  			image: { url },
  			caption: `✨ Random Image — Anime Hot`
  		}, { quoted: m })
  
  		if (typeof global.react === 'function') {
  			await global.react(client, m, 'success')
  		} else if (client.sendMessage) {
  			await client.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
  		}
  	} catch (e) {
  		console.error('[IMAGE:Anime Hot]', e.response?.data || e)
  		if (typeof global.react === 'function') {
  			await global.react(client, m, 'error')
  		} else if (client.sendMessage) {
  			await client.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
  		}
  		doReply('❌ Failed! Fetch nahi ho saka Image Anime Hot.')
  	}
  }
  
  handler.help = ["animehot","hotanime"]
  handler.tags = ['image']
  handler.command = /^(animehot|hotanime)$/i
  handler.limit = true
  handler.register = true
  
  const __haimiya_default = handler;
  
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
