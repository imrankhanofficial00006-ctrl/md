// cr: Abdul MD
// Wiki Wuthering Waves: wuwa-sonata (data local mein ./data/sonata.json, edit file wo ke liye add kar raha/change data)
// Note: feature .wuwa <karakter> jo purana (plugins/anime/wuwa.js) Fixed maujood hai, ye wiki izafi.

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/sonata.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    const list = DATA.map(d => d.nama).join(', ')
    if (!q) return m.reply(`*Sonata Effect (Echo) Wuthering Waves*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${list}`)
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Sonata Effect (Echo)* "${text}" nahi mila.\n\nAvailable:\n${list}`)
    if (hits.length > 1) return m.reply(`Maujood hai kuch nateeja, chunein ghalat ek:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*${d.nama}*\n\n• 2-set: ${d.bonus2}\n• 5-set: ${d.bonus5}`)
}
handler.help = ['wuwa-sonata <nama>']
handler.tags = ['wuwa-wiki']
handler.command = ['wuwa-sonata']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['wuwa-wiki']

// ek command = naam file
export default oneCommand(_plugin, 'wuwa-sonata')
