// cr: Abdul MD
// .delvps <id> — delete karein droplet (diadaptasi se Abdul MD)
import * as V from '../../lib/services/vps-do.js'

let handler = async (m, ctx) => {
    const { reply, prefix, command, text } = ctx
    if (!(await V.guard(m, ctx))) return
    const id = String(text || '').trim()
    if (!V.validId(id)) return reply(`☾ ${V.B('FORMAT')}\n${prefix}${command} <droplet_id>\n\nDekhein ID ke zariye ${prefix}listvps`)

    const r = await V.call('DELETE', `/droplets/${id}`)
    if (!r.ok) return reply(V.errText(prefix, command, r))
    await reply(`☾ ${V.B('VPS DELETED')}\n${V.LINE}\nID : ${id}\nVPS beserta datanya ho chuka delete kiya gaya permanen.`)
}

handler.command = ['delvps', 'deldroplet', 'deletevps']
handler.help = ['delvps']
handler.tags = ['vps']
export default handler
