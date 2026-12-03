// cr: Abdul MD
// .cekvps <id> — detail ek droplet (diadaptasi se Abdul MD)
import * as V from '../../lib/services/vps-do.js'

let handler = async (m, ctx) => {
    const { reply, prefix, command, text } = ctx
    if (!(await V.guard(m, ctx))) return
    const id = String(text || '').trim()
    if (!V.validId(id)) return reply(`☾ ${V.B('FORMAT')}\n${prefix}${command} <droplet_id>\nExample : ${prefix}${command} 123456789\n\nDekhein ID ke zariye ${prefix}listvps`)

    const r = await V.call('GET', `/droplets/${id}`)
    if (!r.ok) return reply(V.errText(prefix, command, r))
    const d = r.data.droplet
    await reply([
        `☾ ${V.B('DETAIL VPS')}`, V.LINE,
        `ID     : ${d.id}`, `Naam   : ${d.name}`,
        `Status : ${d.status === 'active' ? '🟢 Active' : '🔴 ' + d.status}`,
        `IPv4   : ${V.publicIp(d)}`, `IPv6   : ${V.publicIp(d, 'v6')}`, V.LINE,
        `RAM    : ${d.memory} MB`, `CPU    : ${d.vcpus} vCPU`, `Disk   : ${d.disk} GB`,
        `Region : ${d.region?.name || d.region?.slug || '-'}`,
        `OS     : ${[d.image?.distribution, d.image?.name].filter(Boolean).join(' ') || '-'}`, V.LINE,
        `Banaya gaya : ${V.fmtDate(d.created_at)}`
    ].join('\n'))
}

handler.command = ['cekvps', 'cekdroplet', 'infovps', 'vpsstatus']
handler.help = ['cekvps']
handler.tags = ['vps']
export default handler
