// cr: Abdul MD
// Wiki Mobile Legends: ml-rank (data local mein ./data/rank.json, edit file wo ke liye add kar raha/change data)

import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const DATA = JSON.parse(readFileSync(new URL('./data/rank.json', import.meta.url), 'utf8'))

const _plugin = (() => {
const handler = async (m) => {
    return m.reply(`*Tier Rank Mobile Legends*\n\n${DATA.tier.join(' → ')}\n\n*Baad Mythic (ki bunyad par Star):*\n${DATA.tinggi.join(' → ')}`)
}
handler.help = ['ml-rank']
handler.tags = ['mobilelegends']
handler.command = ['ml-rank']
handler.register = true
handler.limit = true
return wrapClassic(handler)
})()

_plugin.tags = ['mobilelegends']

// ek command = naam file
export default oneCommand(_plugin, 'ml-rank')
