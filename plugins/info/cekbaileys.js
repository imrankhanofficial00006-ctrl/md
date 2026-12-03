// cr: Abdul MD
// .cekbaileys — Version Baileys & Function jo supported (diagnosis tez)
const compat = require('../../lib/compat')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'cekbaileys',
  command: ['cekbaileys', 'baileys', 'cekkompat'],
  category: 'info',
  emoji: '🧬',
  desc: 'Version Baileys & feature WhatsApp jo supported',
  run: async ({ sock, reply }) => {
    const r = compat.report(sock)
    const bad = r.items.filter((i) => !i.ok)
    await reply(
      panel('CHECK KAREIN BAILEYS', [
        { head: '🧬 *VERSION*', lines: [`Package : ${r.version}`, `Node : ${r.node}`] },
        { head: '✅ *SUPPORT FEATURE*', lines: r.items.map((i) => `${i.ok ? '✅' : '❌'} ${i.label}`) },
        bad.length && { head: '⚠️ *JO KAM*', lines: bad.map((i) => `${i.label}: ${i.missing.join(', ')}`) }
      ].filter(Boolean), { tip: bad.length ? '💡 Update: npm i @whiskeysockets/baileys@latest phir restart bot. Feature jo kam hoga de raha hai Message clear, nahi crash.' : '💡 Tamam Function jo used bot Available.' })
    )
  }
}
