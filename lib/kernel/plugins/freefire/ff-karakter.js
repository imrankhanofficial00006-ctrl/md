// cr: Abdul MD
// Wiki Free Fire: ff-Character (data local mein ./data/Character.json, edit file wo ke liye add kar raha/change data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/karakter.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { conn, text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    if (!q) {
        return m.reply(`*Character Free Fire*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${DATA.map(d => d.nama).join(', ')}`)
    }
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Character* "${text}" nahi mila.\n\nAvailable:\n${DATA.map(d => d.nama).join(', ')}`)
    if (hits.length > 1) return m.reply(`Maujood hai kuch nateeja, chunein ghalat ek:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*${d.nama}*\n\n• Type: ${d.jenis}\n• Skill: ${d.skill}\n\n${d.info}`)
}
handler.help = ['ff-karakter <nama>']
handler.tags = ['freefire']
handler.command = ['ff-karakter']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['freefire']

// ek command = naam file
export default oneCommand(_plugin, 'ff-karakter')
