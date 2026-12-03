// cr: Abdul MD
// Wiki Valorant: val-rank (data local mein ./data/rank.json, edit file wo ke liye add kar raha/change data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/rank.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m) => {
    return m.reply(`*Tier Rank Valorant*\n\n${DATA.join(' → ')}`)
}
handler.help = ['val-rank']
handler.tags = ['valorant']
handler.command = ['val-rank']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['valorant']

// ek command = naam file
export default oneCommand(_plugin, 'val-rank')
