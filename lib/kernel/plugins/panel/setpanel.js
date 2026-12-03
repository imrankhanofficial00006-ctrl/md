// cr: Abdul MD
// .setpanel <domain> <plta> [pltc] [nodeId] -> save karein panel Pterodactyl PRIBADIMU (chat Private)
// .setpanel            -> dekhein status      .setpanel delete karein -> delete karein panel pribadimu
// Istemal hota hai feature kelola panel (listusr, listsrv, delusr, delsrv, suspend, addsrv, wagera). Nahi hai ke liye jualan panel.
import * as C from '../../lib/panel/core.js'
import { getOwn, setOwn, delOwn, mask, secretGuard, wipeMessage } from '../../lib/core/usercreds.js'
import { checkDomain, cfgFromOwn } from '../../lib/panel/userpanel.js'

let handler = async (m, { sock, text, prefix, command, reply, sender, isOwner }) => {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const cmd = `${prefix}${command}`

    if (!args.length) {
        const own = getOwn(sender, 'panel')
        const bawaan = isOwner && C.cfg(1).ready ? 'panel default bot (config.js)' : 'abhi maujood nahi hai'
        return reply(
            `🖥 *PANEL PRIVATE*\n\n` +
            (own
                ? `• Domain : ${own.domain}\n• PLTA   : \`${mask(own.plta)}\`\n• PLTC   : \`${own.pltc ? mask(own.pltc) : '-'}\`\n• Node   : ${own.node || '-'}\n\n`
                : `Abhi nahi diset. Jo istemal hota hai: ${bawaan}\n\n`) +
            `Save karein: *${cmd} <domain> <plta> [pltc] [nodeId]*\n` +
            `Misaal: ${cmd} https://panel.domainmu.com ptla_xxx ptlc_xxx\nHapus : *${cmd} delete karein*\n\n` +
            `_PLTA = Application API key (Admin > Application API). PLTC (opsional) = Client API key, ke liye status on/off server. Karein chat mein Private._`
        )
    }

    if (/^(hapus|delete|del|reset)$/i.test(args[0])) {
        return reply(delOwn(sender, 'panel') ? '🗑️ Panel pribadimu deleted.' : 'Aapne abhi nahi save kar raha hai panel Private.')
    }

    if (!(await secretGuard(sock, m, reply, prefix))) return
    const [domainRaw, plta, pltc, node] = args
    if (!plta) return reply(`Format: *${cmd} <domain> <plta> [pltc] [nodeId]*`)
    if (node && !/^\d+$/.test(node)) return reply('nodeId zaroori hai number.')

    const chk = await checkDomain(domainRaw)
    if (!chk.ok) return reply(`❌ ${chk.error}`)

    // uji key pehle save hota hai
    const c = cfgFromOwn({ domain: chk.domain, plta, pltc: pltc || '', node })
    const r = await C.call(c, 'app', 'GET', '/api/application/users', null, { per_page: 1 })
    await wipeMessage(sock, m)
    if (!r.ok) return reply(`❌ Nakaam Connected ke panel: ${C.why(r)}\nCheck karein domain aur PLTA (zaroori hai Application API key ke sath Permission read karein/likhein).`)

    const st = setOwn(sender, 'panel', { domain: chk.domain, plta, pltc: pltc || '', node: node || '' })
    return reply(`✅ *Panel Private ${st === 'diganti' ? 'updated' : 'Saved'}* (${chk.domain}, ${r.data?.meta?.pagination?.count ?? '?'} user).\n\nCoba: ${prefix}listusr\n_Pesan contains key ho chuka koshish karein delete kiya gaya; agar abhi bhi maujood hai, delete karein manual._`)
}

handler.command = ['setpanel']
handler.help = ['setpanel <domain> <plta> [pltc]']
handler.tags = ['panel']

export default handler
