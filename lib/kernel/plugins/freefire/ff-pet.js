// cr: Abdul MD
// Wiki Free Fire: ff-pet (data local mein ./data/pet.json, edit file wo ke liye add kar raha/change data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/pet.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { conn, text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    if (!q) {
        return m.reply(`*Pet Free Fire*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${DATA.map(d => d.nama).join(', ')}`)
    }
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Pet* "${text}" nahi mila.\n\nAvailable:\n${DATA.map(d => d.nama).join(', ')}`)
    if (hits.length > 1) return m.reply(`Maujood hai kuch nateeja, chunein ghalat ek:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*${d.nama}*\n\n• Skill: ${d.skill}\n\n${d.info}`)
}
handler.help = ['ff-pet <nama>']
handler.tags = ['freefire']
handler.command = ['ff-pet']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['freefire']

// ek command = naam file
export default oneCommand(_plugin, 'ff-pet')
