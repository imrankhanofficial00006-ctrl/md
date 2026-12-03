// cr: Abdul MD
// Registry plugin "bohongan" Shape donor (engine/haimiya/haimiya2) jo filled se plugin Abdul MD jo sahi-sahi termuat.
// Baghair ye feature jaise .totalfitur2, .benefitowner, .searchplugin read karta hai Table khali -> hasilnya 0.
'use strict'
function live() {
  try {
    return typeof global.__vanPlugins === 'function' ? global.__vanPlugins() : []
  } catch {
    return []
  }
}
function shaped() {
  return live().map((p) => {
    const cmds = [].concat(p.command || []).map(String)
    return {
      config: {
        name: cmds[0] || p.name || 'unknown',
        alias: cmds.slice(1),
        category: String(p.category || 'baqi').toLowerCase(),
        description: p.desc || '',
        usage: p.usage || '',
        isOwner: !!p.owner,
        isPremium: !!p.premium,
        isGroup: !!p.group,
        isPrivate: false,
        isAdmin: !!p.admin,
        isBotAdmin: !!p.botAdmin,
        isEnabled: true
      },
      handler: p.run
    }
  })
}
function byCategory() {
  const out = {}
  for (const p of shaped()) (out[p.config.category] = out[p.config.category] || []).push(p.config.name)
  return out
}
module.exports = { all: shaped, count: () => shaped().length, byCategory, commandNames: () => live().flatMap((p) => [].concat(p.command || []).map(String)) }
