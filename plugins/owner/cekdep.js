// cr: Abdul MD
// .cekdep — owner: check karein Package npm jo needed feature ho chuka Installed ya abhi nahi.
const S = require("../../lib/adapter/core.js")
const path = require('path')
const { createRequire } = require('module')

const handler = async (m, { reply }) => {
	const req = createRequire(path.join(process.cwd(), 'index.js'))
	const pk = req(path.join(process.cwd(), 'package.json'))
	const all = { ...(pk.dependencies || {}), ...(pk.optionalDependencies || {}) }
	const missing = []
	for (const name of Object.keys(all)) {
		try { req.resolve(name) } catch (e) {
			try { req.resolve(name + '/package.json') } catch { missing.push(name) }
		}
	}
	if (!missing.length) return reply(`✅ Sab ${Object.keys(all).length} Package Installed.`)
	return reply(`⚠️ *${missing.length} Package abhi nahi Installed:*\n\n${missing.map((x) => '• ' + x).join('\n')}\n\nRun karein: \`npm install\` phir restart bot.\nFeature jo zaroorat hai Package upar hoga show kar raha hai "Dependensi abhi nahi Installed".`)
}

handler.command = ['cekdep', 'cekfitur']
handler.owner = true

module.exports = S.wrap(handler, { category: 'owner' })
