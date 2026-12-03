// cr: Abdul MD
// main/menu — ek file: metadata + code feature (gabungan se engine5/plugins/main/menu.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "menu",
  "command": [
    "menu",
    "help"
  ],
  "category": "info",
  "desc": "Abdul MD ka khubsurat main menu kholein",
  "usage": ".menu [Category|all]"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/menu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/menu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmUrl = require('url').pathToFileURL(__filename).href;
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { fileURLToPath } = require("url");
  
  const handler = async (m, { sock, getMenuData, usedPrefix, isOwner, isPremium, text, botSet, getMenuConfig, isJadiBot, db, richMenu }) => {
  
  	// Display modern (bergaya referensi): `.menu` = banner + BOT INFO/Aap + Button; `.menu list` = list Chunein Menu
  	{
  		const _t = (text || '').trim().toLowerCase()
  		if (_t === '' || _t === 'list') {
  			try {
  				const modern = require('../../lib/modernmenu.js')
  				const raw = getMenuData() || {}
  				const categories = {}
  				let totalCmds = 0
  				for (const [cat, cmds] of Object.entries(raw)) {
  					const n = (cmds || []).length
  					if (n) { categories[cat] = cmds; totalCmds += n }
  				}
  				if (_t === 'list') {
  					if (await modern.sendMenuList(sock, m, { categories, totalCmds })) return
  				} else {
  					const jam = parseInt(new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', hour12: false }), 10)
  					const greet = jam < 12 ? '🌅 Subah Bakhair' : jam < 17 ? '☀️ Din Bakhair' : jam < 20 ? '🌤️ Shaam Bakhair' : '🌙 Shab Bakhair'
  					const l = (isOwner || isPremium) ? null : db.getLimitInfo(m.sender)
  					const ok = await modern.sendMainMenu(sock, m, {
  						isOwner, isPremium, greet, totalCmds,
  						name: m.pushName || 'Dost',
  						limitText: l ? `${l.limit}/${l.max}` : 'unlimited',
  						botVersion: require('../../package.json').version
  					})
  					if (ok) return
  				}
  			} catch (err) {
  				console.log('[MENU] menu modern nakaam, istemal karein menu text:', err.message)
  			}
  		}
  	}
  	// mode rich (.uimode rich): Card menu interaktif Abdul MD; mode text ya nakaam -> aage barhein Menu par text neeche
  	if (typeof richMenu === 'function' && await richMenu((text || '').trim().toLowerCase())) return
  
  	const rawMenu = getMenuData()
  	const forceText = ['text', 'biasa'].includes((text || '').trim().toLowerCase()) // `.menu text` = menu text polos
	const sub = forceText ? '' : (text || '').trim().toLowerCase()
  
  	const catsLib = require("../../lib/categories.js")
  	const menu = {}
  	for (const [rawCat, cmds] of Object.entries(rawMenu || {})) {
  		const cat = catsLib.canon(rawCat)
  		const extracted = (cmds || []).map(c => {
  			if (typeof c === 'string') return c
  			if (Array.isArray(c)) return c[0]
  			const cmd = c.cmd ?? c.command
  			if (Array.isArray(cmd)) return cmd[0]
  			if (typeof cmd === 'string') return cmd
  			return String(c || '')
  		}).filter(Boolean)
  		menu[cat] = [...new Set([...(menu[cat] || []), ...extracted])].sort((a, b) => a.localeCompare(b))
  	}
  	const orderedCats = catsLib.sortCats(Object.keys(menu).filter((c) => menu[c]?.length))
  	const countsMap = {}
  	for (const c of orderedCats) countsMap[c] = menu[c].length

  	const limitInfo = (isOwner || isPremium) ? 'unlimited' : (() => { const l = db.getLimitInfo(m.sender); return `${l.limit}/${l.max}` })()
  	const greeting = m.pushName || 'Dost'
  	const hm = require("../../lib/haimiyamenu.js")
  	const totalCmd = orderedCats.reduce((n, c) => n + menu[c].length, 0)
  	const head = hm.header({
  		ucapan: hm.ucapan(), name: m.pushName || greeting, botname: global.botname || global.namaBot,
  		versi: global.versi, mode: botSet.public ? 'Public' : 'Self', total: totalCmd,
  		owner: global.namaOwner, status: isOwner ? 'Owner' : isPremium ? 'Premium' : 'User', limit: limitInfo
  	})
  	let teks = ''

  	if (sub === 'all') {
  		teks = head + '\n\n' + orderedCats.map((cat, idx) => hm.section(cat, menu[cat], usedPrefix, idx + 1)).filter(Boolean).join('\n\n')
  	} else if (sub) {
  		const folder = catsLib.canon(sub)
  		const seqIdx = orderedCats.indexOf(folder)
  		teks = head + '\n\n'
  		if (menu[folder]?.length) {
  			teks += hm.section(folder, menu[folder], usedPrefix, seqIdx >= 0 ? seqIdx + 1 : null)
  		} else {
  			teks += `*Category ${sub}* nahi mila.\n\n` + hm.categories(orderedCats, usedPrefix, countsMap)
  		}
  	} else {
  		teks = head + '\n\n' + hm.categories(orderedCats, usedPrefix, countsMap) + '\n\n' + `Type karein *${usedPrefix}menu all* tamam commands sequence mein dekhne ke liye, ya *${usedPrefix}menu <category>* kisi ek category ke liye.`
  	}

  	if (sub) teks += '\n\n' + hm.footer()
  	if (global.menuPromo) teks = `${String(teks).replace(/\s+$/, '')}\n\n${global.menuPromo}`

  	// Menu rich/modern ho chuka ditangani upar (modernmenu / richMenu). Yahan sirf bhejein menu text.
  	// (Pehle ke zariye entry.build() se setmenu.js purana -> hamesha error "entry.build is not a function".)
  	return sock.sendMessage(m.chat, { text: teks }, { quoted: m })
  }
  
  handler.command = ['menu']
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
