// cr: Abdul MD
// Set karein Role Seller panel.
// Reseller Panel -> ijazat .1gb ... .unli
//   Admin Panel    -> + add kar raha/delete kar raha Reseller
//   PT Panel       -> + bana raha admin panel (.cadmin) aur add kar raha/delete kar raha Admin
//   Owner Panel    -> + add kar raha/delete kar raha PT Panel
// Bot Owner -> sab, Included add kar raha/delete kar raha Owner Panel
//   .addresellerp .addadminp .addptp .addownp   <number | @tag | reply>
//   .delresellerp .deladminp .delptp .delownp   <number | @tag | reply>
//   .listseller (alias .premlist) list sab Seller panel
import * as C from '../../lib/panel/core.js'
import * as UI from '../../lib/panel/ui.js'
import { getMeta } from '../../lib/platform/wa.js'
import { pickTargetJid, resolveIds } from '../../lib/core/data.js'
import { recordRole } from '../../lib/panel/log.js'

const { bold: B } = UI

// command -> [Role, Power Min pelaku, add karein?]
const MAP = {
    addresellerp: ['reseller', 2, true], delresellerp: ['reseller', 2, false],
    addadminp: ['admin', 3, true], deladminp: ['admin', 3, false],
    addptp: ['pt', 4, true], delptp: ['pt', 4, false],
    addownp: ['owner', 5, true], delownp: ['owner', 5, false]
}
const NEED = { 2: 'Admin Panel upar', 3: 'PT Panel upar', 4: 'Owner Panel upar', 5: 'Bot Owner' }

function listAll(reply, prefix) {
    const rows = []
    let total = 0
    for (const r of [...C.ROLES].reverse()) {
        const list = C.listRole(r)
        total += list.length
        rows.push(`${B(C.ROLE_LABEL[r])} (${list.length})`, ...(list.length ? list.map((n, i) => `${i + 1}. +${n}`) : ['—']), '')
    }
    return reply([`☾ ${B('SELLER PANEL')}`, UI.LINE, ...rows, UI.LINE, `Total ${total} log`, `Add karein: ${prefix}addresellerp 628xxx`].join('\n'))
}

let handler = async (m, { sock, text, prefix, command, reply, isOwner }) => {
    const meta = m.isGroup ? await getMeta(sock, m.chat).catch(() => null) : null
    const actorRole = await C.roleOf(sock, m.sender, isOwner, meta)

    if (command === 'listseller' || command === 'premlist') {
        if (!actorRole) return reply('List Seller sirf ke liye Seller panel.')
        return listAll(reply, prefix)
    }

    const [role, need, adding] = MAP[command]
    if (C.rankOf(actorRole) < need) return reply(`☾ ${B('ACCESS REJECTED')}\nCommand ye sirf ${NEED[need]}.`)

    const target = pickTargetJid(m, text)
    if (!target) return reply(`☾ ${B('FORMAT')}\n${prefix}${command} 628xxx\nYa tag orangnya / reply pesannya.`)

    const number = await C.numberOf(sock, target, meta)
    const label = C.ROLE_LABEL[role]
    const by = await C.numberOf(sock, m.sender, meta).catch(() => '')
    if (adding) {
        const ok = C.addRole(role, number)
        recordRole({ action: 'add', role, number, by, byRole: actorRole, ok })
        return reply(ok ? `☾ ${B('SUCCESS')}\n+${number} abhi ${label}.` : `+${number} ho chuka ban gaya ${label}.`)
    }
    // delete karein: cocokkan sab ID (number + LID) ka shakhs wo
    const ids = await resolveIds(sock, target, meta)
    const ok = C.delRole(role, [number, ...ids])
    recordRole({ action: 'del', role, number, by, byRole: actorRole, ok })
    return reply(ok ? `☾ ${B('SUCCESS')}\n+${number} dicabut se ${label}.` : `+${number} nahi ${label}.`)
}

handler.command = ['panelrole', 'listseller', 'premlist']
handler.as = 'listseller'
handler.help = ['addresellerp', 'addadminp', 'addptp', 'addownp', 'panelrole listseller']
handler.tags = ['panel']

export default handler
