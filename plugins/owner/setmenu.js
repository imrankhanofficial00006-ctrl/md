// cr: Abdul MD
// owner/setmenu — badlein Type Display menu: text (Reply text normal) ya rich (Card RICH HTML).
// Note: pehle file ye contains 2 implementasi "setmenu" numpuk toh ek (Version purana 7-Type UI
// jo ho chuka Dead/nahi istemal hota hai, ditimpa ki taraf se Version text/rich neeche ke zariye lib/uimode.js).
// Version purana ho chuka delete kiya gaya taake nahi dobara tabrakan/membingungkan ke sath Version on ye.
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "setmenu",
  "command": [
    "setmenu"
  ],
  "category": "owner",
  "desc": "change karein Type Display menu",
  "usage": ".setmenu 1-2",
  "owner": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/setmenu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setmenu.js'
  const __hmExports = {};

  // sirf dua Options: text (menu text normal) & rich (Card rich). Save hota hai ke zariye lib/uimode.js
  const MENU_TYPES = {
  	1: { key: 'text', label: 'Text', description: 'Menu text normal' },
  	2: { key: 'rich', label: 'Rich', description: 'Card rich (banner + Button)' }
  }
  const uimode = require('../../lib/uimode.js')

  const handler = async (m, { sock, text, usedPrefix, reply }) => {
  	const arg = (text || '').trim().toLowerCase()
  	const byName = Object.values(MENU_TYPES).find((v) => v.key === arg)
  	const choice = byName || MENU_TYPES[arg]

  	if (!arg) {
  		const current = uimode.get()
  		const list = Object.entries(MENU_TYPES).map(([num, v]) => ` ${num}. *${v.label}* — ${v.description}`).join('\n')
  		return reply(`*Set Type menu*\nMenu waqt ye: *${current === 'rich' ? 'Rich' : 'Text'}*\n\n*Pilihan:*\n${list}\n\nUse karein: *${usedPrefix}setmenu 1* (text) ya *${usedPrefix}setmenu 2* (rich)`)
  	}

  	if (!choice) return reply(`Options ghalat hai. Type karein *${usedPrefix}setmenu* ke liye dekhein Options (text / rich).`)

  	uimode.set(choice.key)
  	return reply(`✅ Type menu tabdeel kiya gaya ke *${choice.label}*.\nType karein *${usedPrefix}menu* ke liye trying.`)
  }

  handler.command = ['setmenu']
  handler.owner = true

  const __hmDefault = handler
  Object.defineProperty(__hmExports, "MENU_TYPES", { enumerable: true, get: () => MENU_TYPES });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
