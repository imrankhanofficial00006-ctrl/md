// cr: Abdul MD
import * as V from '../../lib/services/vps-do.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const busy = new Set()

let handler = async (m, ctx) => {
    const { sock, reply, prefix, command, text } = ctx
    if (!(await V.guard(m, ctx))) return

    const plans = V.plans()
    const spec = plans[command]
    if (!spec) return reply('Package VPS nahi mila.')

    const hostname = String(text || '').trim().split(/\s+/)[0]
    if (!hostname) {
        return reply([
            `☾ ${V.B('FORMAT')}`, `${prefix}${command} <hostname>`, `Example : ${prefix}${command} myserver`, '',
            V.B('Package Available'),
            ...Object.entries(plans).map(([k, s]) => `• ${prefix}${k} — ${s.ram} RAM, ${s.cpu}`)
        ].join('\n'))
    }
    if (!/^[a-zA-Z0-9-]{1,63}$/.test(hostname)) return reply('Hostname sirf ijazat Letter, number, aur minus (Max 63 Character).')
    if (busy.has(hostname.toLowerCase())) return reply('VPS ke sath hostname wo ho raha banaya gaya.')
    busy.add(hostname.toLowerCase())

    try {
        const password = V.genPassword()
        const region = V.DO().region || 'sgp1'
        await reply(`☾ ${V.B('CREATE KAR RAHA HAI VPS')}\n${V.LINE}\nHostname : ${hostname}\nSpek     : ${spec.ram} RAM, ${spec.cpu}\nRegion   : ${region}`)

        const created = await V.call('POST', '/droplets', {
            name: hostname, region, size: spec.size, image: V.DO().image || 'ubuntu-22-04-x64',
            backups: false, ipv6: true, tags: V.DO().tags || ['Abdul MD'],
            user_data: `#cloud-config\npassword: ${password}\nchpasswd: { expire: False }\nssh_pwauth: True`
        })
        if (!created.ok) return reply(V.errText(prefix, command, created))

        const id = created.data.droplet.id
        await reply(`☾ ${V.B('WAITING VPS READY')}\n${V.LINE}\nID : ${id}\nEstimasi taqreeban 1 minute.`)

        // intezar karein status chalu hai + IP Public (Max ~3 minute), pengganti sleep 60 second Abdul MD
        let info = null
        for (let i = 0; i < 18; i++) {
            await V.sleep(10000)
            const r = await V.call('GET', `/droplets/${id}`)
            if (r.ok && r.data.droplet.status === 'active' && V.publicIp(r.data.droplet) !== '-') { info = r.data.droplet; break }
        }
        const ip = info ? V.publicIp(info) : 'abhi available nahi hai (check karein .cekvps ' + id + ')'

        const detail = [
            `☾ ${V.B('VPS SUCCESS! CREATE HO GAYA')}`, V.LINE,
            `ID       : ${id}`, `Hostname : ${hostname}`, `IP       : ${ip}`, `User     : root`, `Password : ${password}`, V.LINE,
            `RAM      : ${spec.ram}`, `CPU      : ${spec.cpu}`, `Region   : ${region}`, `OS       : Ubuntu 22.04`, V.LINE,
            'Simpan data ini baik-baik. Password tidak bisa dikirim ulang.'
        ].join('\n')

        const sent = await sock.sendMessage(m.sender, { text: detail }).then(() => true).catch(() => false)
        await reply(sent
            ? `☾ ${V.B('VPS READY')}\n${V.LINE}\nData login bheja gaya chat mein Private aap.`
            : `☾ ${V.B('VPS READY')}\n${V.LINE}\nDM nakaam, toh data login show kiya gaya yahan:\n\n${detail}`)
    } finally { busy.delete(hostname.toLowerCase()) }
}

handler.command = Object.keys(V.plans())
handler.help = Object.keys(V.plans()).slice(0, 1)
handler.tags = ['vps']
const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'createvps', { menu: true })
