// cr: Abdul MD
// Kelola fill karein panel Pterodactyl milikmu khud (nahi hai panel jualan Shop).
// Set karein pehle panelmu: .setpanel <domain> <plta> [pltc]. Bot Owner baghair panel Private use karta hai panel mein config.js.
//   .listusr [hal]     list user          .listadm [hal]    list admin
//   .listsrv [hal]     list server        .delusr <id>      delete karein user
//   .delsrv <id>       delete karein server         .suspend <id>     suspend server
//   .unsuspend <id>    kholein suspend         .addsrv naam,Details,userId,eggId,locationId,Memory/disk,cpu
// Add karein number 2 mein end (mis. .listusr2) ke liye use karta hai server 2.
import * as C from '../../lib/panel/core.js'
import * as UI from '../../lib/panel/ui.js'
import { recordAction as recordShopAction } from '../../lib/panel/log.js'
import { pickPanel } from '../../lib/panel/userpanel.js'

// Action mein panel PRIVATE user nahi dicatat ke History Shop (taake nahi menimpa data server jualan)
const recordAction = (a) => { if (!a.__own) recordShopAction(a) }

const { bold: B } = UI

const BASE = ['listusr', 'listsrv', 'listadm', 'delusr', 'delsrv', 'suspend', 'unsuspend', 'addsrv']
const split = (cmd) => {
    const two = /2$/.test(cmd) && BASE.includes(cmd.slice(0, -1))
    return { cmd: two ? cmd.slice(0, -1) : cmd, n: two ? 2 : 1 }
}
const fail = (title, detail) => [`☾ ${B(title)}`, UI.LINE, detail].join('\n')

async function pager(ctx, c, n, kind) {
    const { text, prefix, command, reply } = ctx
    const page = Math.max(1, parseInt(String(text || '').trim().split(/\s+/)[0]) || 1)
    const adminOnly = kind === 'adm'
    const isUsers = kind !== 'srv'

    const r = isUsers ? await C.listUsers(c, page) : await C.listServers(c, page)
    if (!r.ok) return reply(fail('FAILED! READ NAHI HO SAKA PANEL', C.why(r)))
    const pg = r.data.meta.pagination
    const items = r.data.data.map(x => x.attributes)
    const sfx = n === 2 ? '2' : ''

    let rows
    if (isUsers) {
        rows = items.filter(u => !adminOnly || u.root_admin)
            .map(u => `${String(u.id).padStart(3)}  ${u.username}${u.root_admin ? '  [admin]' : ''}\n     ${u.first_name} ${u.last_name}`)
    } else {
        const states = await Promise.all(items.map(s => C.powerState(c, s.uuid).catch(() => null)))
        rows = items.map((s, i) => `${String(s.id).padStart(3)}  ${s.name}\n     ${states[i] || (s.suspended ? 'suspended' : s.status || 'nahi known')}`)
    }

    const title = kind === 'srv' ? 'LIST SERVER' : adminOnly ? 'LIST ADMIN' : 'LIST USER'
    const out = [`☾ ${B(title)}${n === 2 ? ' • SERVER 2' : ''}`, UI.LINE, ...(rows.length ? rows : ['(kosong di halaman ini)']), UI.LINE, `Page ${pg.current_page}/${pg.total_pages} • total ${pg.count}`]
    if (pg.current_page < pg.total_pages) out.push(`Berikutnya: ${prefix}${command.replace(/2$/, '')}${sfx} ${pg.current_page + 1}`)
    return reply(out.join('\n'))
}

async function act(ctx, c, kind, id, n, m) {
    const { reply, sock } = ctx
    let r, okText
    if (kind === 'delusr') { r = await C.deleteUser(c, id); okText = `User ID ${id} delete kiya gaya.` }
    else if (kind === 'delsrv') { r = await C.deleteServer(c, id); okText = `Server ID ${id} delete kiya gaya.` }
    else if (kind === 'suspend') { r = await C.suspend(c, id, true); okText = `Server ID ${id} disuspend.` }
    else { r = await C.suspend(c, id, false); okText = `Suspend server ID ${id} dibuka.` }
    const by = await C.numberOf(sock, m.sender).catch(() => '')
    recordAction({ __own: c.own, action: kind, server: n, target: id, by, byRole: 'bot', ok: r.ok, error: r.ok ? undefined : (r.status === 404 ? 'ID nahi mila' : C.why(r)) })
    if (!r.ok) return reply(fail('FAILED', r.status === 404 ? `ID ${id} nahi mila.` : C.why(r)))
    return reply([`☾ ${B('SUCCESS')}`, UI.LINE, okText].join('\n'))
}

async function addServer(ctx, c, n, m) {
    const { text, prefix, command, reply, sock } = ctx
    const s = String(text || '').split(',').map(x => x.trim())
    if (s.length < 7) return reply(`☾ ${B('FORMAT')}\n${prefix}${command} naam,Details,userId,eggId,locationId,Memory/disk,cpu\nExample : ${prefix}${command} bot1,-,12,15,1,2048/4096,100`)
    const [name, desc, userId, egg, loc, md, cpu] = s
    const [mem, disk] = String(md).split('/')
    if (![userId, egg, loc, mem, disk, cpu].every(v => /^\d+$/.test(String(v)))) return reply('userId, eggId, locationId, Memory/disk, aur cpu zaroori hai number.')

    const r = await C.createServer({ ...c, egg: Number(egg), location: Number(loc) }, {
        name, description: desc && desc !== '-' ? desc : undefined, userId: Number(userId),
        plan: { ram: Number(mem), disk: Number(disk), cpu: Number(cpu) }
    })
    const by = await C.numberOf(sock, m.sender).catch(() => '')
    if (!r.ok) {
        recordAction({ __own: c.own, action: 'addsrv', server: n, target: name, by, byRole: 'bot', ok: false, error: r.error, data: { name, userId, egg, location: loc } })
        return reply(fail('FAILED! CREATE NAHI HO SAKA SERVER', r.error))
    }
    const v = r.server
    recordAction({ __own: c.own, action: 'addsrv', server: n, target: v.id, by, byRole: 'bot', ok: true, data: { id: v.id, uuid: v.uuid, name: v.name, userId: Number(userId), limits: v.limits } })
    return reply([`☾ ${B('SERVER CREATED')}`, UI.LINE, `ID     : ${v.id}`, `UUID   : ${v.uuid}`, `Naam   : ${v.name}`, `RAM    : ${C.mbLabel(v.limits.memory)}`, `Disk   : ${C.mbLabel(v.limits.disk)}`, `CPU    : ${C.cpuLabel(v.limits.cpu)}`, `Banaya gaya : ${v.created_at}`].join('\n'))
}

let handler = async (m, ctx) => {
    const { cmd, n } = split(ctx.command)
    const sel = await pickPanel(ctx, n)
    if (sel.error) return ctx.reply(sel.error)
    const c = sel.c
    if (!c.ready) return ctx.reply(c.own ? 'Panel pribadimu abhi nahi Complete. Set karein repeat ke zariye .setpanel <domain> <plta> [pltc]' : C.notReadyMsg(n))
    if (cmd === 'listusr') return pager(ctx, c, n, 'usr')
    if (cmd === 'listadm') return pager(ctx, c, n, 'adm')
    if (cmd === 'listsrv') return pager(ctx, c, n, 'srv')
    if (cmd === 'addsrv') return addServer(ctx, c, n, m)

    const id = String(ctx.text || '').trim().split(/\s+/)[0].replace(/\D/g, '')
    if (!id) return ctx.reply(`ID- kahan?\nExample : ${ctx.prefix}${ctx.command} 12`)
    return act(ctx, c, cmd, id, n, m)
}

handler.command = ['panelmanage', '2']
handler.as = '2'
handler.help = ['listusr', 'listsrv', 'listadm', 'delusr', 'delsrv', 'suspend', 'unsuspend', 'addsrv']
handler.tags = ['panel']

export default handler
