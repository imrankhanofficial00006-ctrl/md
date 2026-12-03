// cr: Abdul MD
// Wiki Free Fire: ff-map (data local mein ./data/map.json, edit file wo ke liye add kar raha/change data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/map.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m) => {
    let out = '*Map Free Fire*\n'
    for (const [mode, list] of Object.entries(DATA)) {
        out += `\n*${mode}*\n${list.map(x => `• *${x.nama}* — ${x.info}`).join('\n')}\n`
    }
    return m.reply(out.trim())
}
handler.help = ['ff-map']
handler.tags = ['freefire']
handler.command = ['ff-map']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['freefire']

// ek command = naam file
export default oneCommand(_plugin, 'ff-map')
