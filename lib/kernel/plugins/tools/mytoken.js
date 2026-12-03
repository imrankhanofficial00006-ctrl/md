// cr: Abdul MD
// .mytoken -> summary sab token jo kabhi aap save karein (disamarkan)
// .mytoken reset            -> delete karein Sab token milikmu
// .mytoken reset <layanan> -> delete karein ek: github | vercel | do | panel
// Change kar raha hai token: sirf set dobara (.settoken / .setvercel / .setdo / .setpanel), data purana automatic tertimpa.
import { allOwn, delOwn, SERVICES, mask } from '../../lib/core/usercreds.js'

const ALIAS = { github: 'github', gh: 'github', vercel: 'vercel', do: 'digitalocean', digitalocean: 'digitalocean', vps: 'digitalocean', panel: 'panel' }
const CMD = { github: 'settoken', vercel: 'setvercel', digitalocean: 'setdo', panel: 'setpanel' }
const when = (t) => (t ? new Date(t).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }) : '-')

let handler = async (m, { text, prefix, reply, sender }) => {
    const [sub, which] = String(text || '').trim().toLowerCase().split(/\s+/)

    if (/^(reset|hapus|delete|del)$/.test(sub || '')) {
        if (!which || which === 'all' || which === 'semua') {
            return reply(delOwn(sender) ? '🗑️ Tamam token milikmu deleted. Set dobara kab sirf agar chahte hain memakainya.' : 'Aapne abhi nahi save kar raha hai token kya pun.')
        }
        const svc = ALIAS[which]
        if (!svc) return reply(`Layanan nahi known. Chunein: github, vercel, do, panel`)
        return reply(delOwn(sender, svc) ? `🗑️ Token ${SERVICES[svc].label} milikmu delete kiya gaya.` : `Aap abhi nahi save kar raha hai token ${SERVICES[svc].label}.`)
    }

    const mine = allOwn(sender)
    const rows = Object.keys(SERVICES).map(svc => {
        const v = mine[svc]
        if (!v) return `• ${SERVICES[svc].label}: abhi nahi diset  (${prefix}${CMD[svc]})`
        const main = svc === 'panel' ? `${v.domain} • ${mask(v.plta)}` : mask(v.token)
        return `• ${SERVICES[svc].label}: \`${main}\`\n updated ${when(v.updatedAt)}`
    })
    return reply(
        `🔑 *TOKEN Aap*\n\n${rows.join('\n')}\n\n` +
        `Badlein: set dobara ke sath token naya (automatic menimpa).\n` +
        `Reset ek: *${prefix}mytoken reset github*\nReset sab: *${prefix}mytoken reset*\n` +
        `_Token Saved permanen, zaroorat nahi set repeat baad bot restart._`
    )
}

handler.command = ['mytoken']
handler.help = ['mytoken']
handler.tags = ['tools']

export default handler
