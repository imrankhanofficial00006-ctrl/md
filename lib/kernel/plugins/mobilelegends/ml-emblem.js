// cr: Abdul MD
// Wiki Mobile Legends: ml-emblem (data local mein ./data/emblem.json, edit file wo ke liye add kar raha/change data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/emblem.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    const list = DATA.map(d => d.nama).join(', ')
    if (!q) return m.reply(`*Emblem Mobile Legends*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${list}`)
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Emblem* "${text}" nahi mila.\n\nAvailable:\n${list}`)
    if (hits.length > 1) return m.reply(`Maujood hai kuch nateeja, chunein ghalat ek:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*Emblem ${d.nama}*\n\n• Fokus: ${d.fokus}\n\n${d.info}`)
}
handler.help = ['ml-emblem <nama>']
handler.tags = ['mobilelegends']
handler.command = ['ml-emblem']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['mobilelegends']

// ek command = naam file
export default oneCommand(_plugin, 'ml-emblem')
