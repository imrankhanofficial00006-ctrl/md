// cr: Abdul MD
// Wiki Zenless Zone Zero: zzz-atribut (data local mein ./data/atribut.json, edit file wo ke liye add kar raha/change data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/atribut.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m, { text, usedPrefix, command }) => {
    const q = String(text || '').trim().toLowerCase()
    const list = DATA.map(d => d.nama).join(', ')
    if (!q) return m.reply(`*Atribut Zenless Zone Zero*\n\nMisaal: *${usedPrefix}${command} ${DATA[0].nama.toLowerCase()}*\n\nTersedia:\n${list}`)
    const exact = DATA.filter(d => d.nama.toLowerCase() === q)
    const hits = exact.length ? exact : DATA.filter(d => d.nama.toLowerCase().includes(q))
    if (!hits.length) return m.reply(`*Atribut* "${text}" nahi mila.\n\nAvailable:\n${list}`)
    if (hits.length > 1) return m.reply(`Maujood hai kuch nateeja, chunein ghalat ek:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
    const d = hits[0]
    return m.reply(`*${d.nama}*\n\n• Anomali: ${d.anomali}\n\n${d.info}`)
}
handler.help = ['zzz-atribut <nama>']
handler.tags = ['zenless']
handler.command = ['zzz-atribut']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['zenless']

// ek command = naam file
export default oneCommand(_plugin, 'zzz-atribut')
