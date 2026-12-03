// cr: Abdul MD
// .listvps — list sab droplet DigitalOcean (diadaptasi se Abdul MD)
import * as V from '../../lib/services/vps-do.js'

let handler = async (m, ctx) => {
    const { reply, prefix, command } = ctx
    if (!(await V.guard(m, ctx))) return
    const r = await V.call('GET', '/droplets?per_page=100')
    if (!r.ok) return reply(V.errText(prefix, command, r))

    const list = r.data.droplets || []
    if (!list.length) return reply(`☾ ${V.B('LIST VPS')}\n${V.LINE}\nAbhi nahi maujood hai VPS.`)

    const rows = list.map(d => [
        `${d.status === 'active' ? '🟢' : '🔴'} ${V.B(d.name)}`,
        `ID     : ${d.id}`,
        `IP     : ${V.publicIp(d)}`,
        `Spek   : ${d.memory} MB • ${d.vcpus} vCPU • ${d.disk} GB`,
        `Region : ${d.region?.slug || '-'}`
    ].join('\n'))
    await reply([`☾ ${V.B('LIST VPS DIGITALOCEAN')}`, `Total : ${list.length} droplet`, V.LINE, rows.join('\n\n')].join('\n'))
}

handler.command = ['listvps', 'listdroplet', 'vpslist']
handler.help = ['listvps']
handler.tags = ['vps']
export default handler
