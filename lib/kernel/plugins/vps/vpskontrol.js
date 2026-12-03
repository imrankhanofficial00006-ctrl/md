// cr: Abdul MD
// .turnon / .turnoff / .restartvps <id> — kontrol power droplet (diadaptasi se Abdul MD)
import * as V from '../../lib/services/vps-do.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const ACTIONS = {
    turnon:     { type: 'power_on',  icon: '🟢', label: 'MENYALAKAN' },
    turnoff:    { type: 'power_off', icon: '🔴', label: 'OFF KAR RAHA HAI' },
    restartvps: { type: 'reboot',    icon: '🔄', label: 'ME-RESTART' },
    rebootvps:  { type: 'reboot',    icon: '🔄', label: 'ME-RESTART' }
}

let handler = async (m, ctx) => {
    const { reply, prefix, command, text } = ctx
    if (!(await V.guard(m, ctx))) return
    const act = ACTIONS[command]
    if (!act) return
    const id = String(text || '').trim()
    if (!V.validId(id)) return reply(`☾ ${V.B('FORMAT')}\n${prefix}${command} <droplet_id>\n\nDekhein ID ke zariye ${prefix}listvps`)

    const r = await V.call('POST', `/droplets/${id}/actions`, { type: act.type })
    if (!r.ok) return reply(V.errText(prefix, command, r))
    await reply(`☾ ${V.B('ACTION SENT')}\n${V.LINE}\n${act.icon} ${act.label} VPS\nID     : ${id}\nStatus : ${r.data.action?.status || 'in-progress'}`)
}

handler.command = Object.keys(ACTIONS)
handler.help = ['turnon', 'turnoff', 'restartvps']
handler.tags = ['vps']
const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'vpskontrol', { menu: true })
