// cr: Abdul MD
// .sisavps — Remaining kuota droplet Account DigitalOcean (diadaptasi se Abdul MD)
import * as V from '../../lib/services/vps-do.js'

let handler = async (m, ctx) => {
    const { reply, prefix, command } = ctx
    if (!(await V.guard(m, ctx))) return
    const [acc, drops] = await Promise.all([V.call('GET', '/account'), V.call('GET', '/droplets?per_page=1')])
    if (!acc.ok) return reply(V.errText(prefix, command, acc))
    if (!drops.ok) return reply(V.errText(prefix, command, drops))

    const a = acc.data.account
    const used = drops.data.meta?.total ?? (drops.data.droplets || []).length
    await reply([
        `☾ ${V.B('KUOTA DIGITALOCEAN')}`, V.LINE,
        `Limit    : ${a.droplet_limit} droplet`, `Used : ${used} droplet`, `Remaining : ${Math.max(0, a.droplet_limit - used)} droplet`, V.LINE,
        `Email  : ${a.email}`, `Status : ${a.status}`
    ].join('\n'))
}

handler.command = ['sisavps', 'sisadroplet', 'vpsquota']
handler.help = ['sisavps']
handler.tags = ['vps']
export default handler
