// cr: Abdul MD
/**
 * Backup database ke zariye command (sirf owner)
 *
 * .backupdb backup abhi (sent chat mein Private owner + save hota hai server par)
 * .setbackup dekhein & set karein auto backup (use karein Button)
 * .setbackup on|off ON karein / OFF karein auto backup
 * .setbackup interval 30|6j|1h interval (minute | j = jam | h = Day), min 5 minute
 * .setbackup send karein owner|ye|628xxx|<id grup> Destination pengiriman
 * .setbackup local on|off save karein salinan server par (folder database/backup-db)
 * .setbackup Max 10 Amount salinan local jo save hota hai
 * .setbackup reset wapas ke Settings config.js
 * .listbackup list salinan local
 * .getbackup <no|nama> send karein salinan local
 * .delbackup <no|nama> delete karein salinan local
 * .restoredb <no|nama> return karein database se salinan local
 */

import fs from 'fs'
import {
    getBackupConfig, setBackupConfig, resetBackupConfig, lastBackupAt,
    buildDbZip, saveLocalBackup, listLocalBackups, resolveBackup, backupPath, deleteLocalBackup,
    restoreFromZip, dbSizes, fmtSize, wibStamp,
    BACKUP_DIR, BACKUP_MAX_MB, INTERVAL_MIN, INTERVAL_MAX, KEEP_MAX
} from '../../lib/db/backup.js'
import { buttonsToText } from '../../lib/platform/wa.js'
import { saveDB } from '../../lib/db/database.js'

const quick = (text, id) => ({ type: 'reply', text, id })

const normalizeNumber = (raw) => String(raw || '').replace(/\D/g, '').replace(/^0/, '62')

// "30" | "30m" | "6j" | "6jam" | "1h" | "1hari" -> minute
function parseInterval(raw) {
    const m = String(raw || '').trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(m|menit|j|jam|h|hari)?$/)
    if (!m) return null
    const n = Number(m[1].replace(',', '.'))
    const unit = m[2] || 'm'
    const mult = unit.startsWith('j') ? 60 : unit.startsWith('h') ? 1440 : 1
    return Math.round(n * mult)
}

const fmtInterval = (min) => {
    if (min % 1440 === 0) return `${min / 1440} Day`
    if (min % 60 === 0) return `${min / 60} jam`
    return `${min} minute`
}

const describeTarget = (spec) => {
    if (spec === 'owner') return 'tamam owner'
    if (Array.isArray(spec)) return spec.map((j) => String(j).replace(/@.*$/, '')).join(', ') || '-'
    return String(spec)
}

let handler = async (m, { sock, jid, sender, text, command, reply, isOwner, usedPrefix, prefix }) => {
    if (m.fromMe && m.isGroup) return
    const p = usedPrefix ?? prefix ?? '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)

    // bhejein paigham + Button; agar Button nakaam, bhejein text normal + list perintahnya
    const sendBtn = async (body, buttons) => {
        try {
            return await sock.sendButtons(jid, { text: body, footer: global.namebot || 'Abdul MD', buttons }, { quoted: m })
        } catch {
            const extra = buttonsToText(buttons)
            return reply(extra ? `${body}\n\n${extra}` : body)
        }
    }

    // file backup bheja gaya chat mein Private (mat Group mein)
    const fileTarget = m.isGroup ? sender : jid
    const sendFile = async (buf, fileName, caption) => {
        await sock.sendMessage(fileTarget, { document: buf, fileName, mimetype: 'application/zip', caption })
        if (m.isGroup) await sock.sendMessage(jid, { text: 'File backup ho chuka bheja gaya chat mein Private aap.', mentions: [sender] }, { quoted: m })
    }

    const settingButtons = (c) => [
        quick(c.on ? '⏸ OFF karein Auto Backup' : '▶️ ON karein Auto Backup', `${p}setbackup ${c.on ? 'off' : 'on'}`),
        {
            type: 'single_select',
            text: '⏱ Set karein Interval',
            sections: [{
                title: 'Auto backup har...',
                rows: [15, 30, 60, 180, 360, 720, 1440].map((mnt) => ({
                    title: fmtInterval(mnt),
                    description: c.intervalMenit === mnt ? 'ho raha used' : '',
                    id: `${p}setbackup interval ${mnt}`
                }))
            }]
        },
        quick('📍 Send karein chat mein Ye', `${p}setbackup bhejein ye`),
        quick('👤 Send karein Owner ko', `${p}setbackup bhejein owner`),
        quick(c.simpanLokal ? '🗂 OFF karein Salinan Local' : '🗂 ON karein Salinan Local', `${p}setbackup local ${c.simpanLokal ? 'off' : 'on'}`),
        quick('💾 Backup Abhi', `${p}backupdb`),
        quick('📋 List Backup', `${p}listbackup`)
    ]

    const statusText = (c) => {
        const last = lastBackupAt()
        const next = c.on && last ? wibStamp(last + c.intervalMenit * 60000) + ' WIB' : '-'
        const sizes = dbSizes()
        const total = sizes.reduce((a, b) => a + b.size, 0)
        return (
            `*[ BACKUP DATABASE ]*\n\n` +
            `Auto backup  : ${c.on ? '✅ Active' : '❌ Dead'}\n` +
            `Interval     : ${fmtInterval(c.intervalMenit)}\n` +
            `Bhejein ke     : ${describeTarget(c.kirimKe)}\n` +
            `Salinan local: ${c.simpanLokal ? `✅ save karein ${c.maksLokal} aakhri (${BACKUP_DIR})` : '❌ Dead'}\n` +
            `Aakhri : ${last ? wibStamp(last) + ' WIB' : '-'}\n` +
            `Agla / Next : ${next}\n\n` +
            `*Database abhi* (${fmtSize(total)})\n` +
            sizes.map((s) => `• ${s.file} — ${fmtSize(s.size)}`).join('\n') + `\n\n` +
            `Salinan Saved: ${listLocalBackups().length}`
        )
    }

    // ───────── .backupdb ─────────
    if (command === 'backupdb') {
        await reply('Bana raha backup database...')
        let built
        try { built = buildDbZip() } catch (e) { return reply(`Backup nakaam: ${e.message}`) }
        if (!built) return reply('Nahi maujood hai file database jo sakta hai dibackup.')

        const c = getBackupConfig()
        let savedLocal = false
        if (c.simpanLokal) {
            try { saveLocalBackup(built.zip, built.fileName, c.maksLokal); savedLocal = true } catch (e) { console.error('[backupdb] save karein local:', e.message) }
        }

        const info = `💾 *BACKUP DATABASE*\n\nTime : ${wibStamp()} WIB\nFile   : ${built.files}\nSize : ${built.mb.toFixed(2)} MB`
        const after = [quick('📋 List Backup', `${p}listbackup`), quick('⚙️ Settings', `${p}setbackup`)]

        if (built.mb > BACKUP_MAX_MB) {
            return sendBtn(
                `${info}\n\nSize melebihi limit bhejein WhatsApp (${BACKUP_MAX_MB} MB), toh file nahi bheja gaya.` +
                (savedLocal ? `\nSalinan Saved server par: *${BACKUP_DIR}/${built.fileName}*` : '\nON karein salinan local taake backup Fixed Saved server par.'),
                after
            )
        }

        try {
            await sendFile(built.zip, built.fileName, info + (savedLocal ? '\n\nSalinan bhi save hota hai server par.' : ''))
        } catch (e) {
            return sendBtn(`Backup banaya gaya lekin nakaam bheja gaya: ${e.message}${savedLocal ? `\nSalinan maujood hai server par: ${BACKUP_DIR}/${built.fileName}` : ''}`, after)
        }
        return sendBtn('Backup complete ✅', after)
    }

    // ───────── .setbackup ─────────
    if (command === 'setbackup') {
        const sub = (args[0] || '').toLowerCase()
        let note = ''

        if (!sub || sub === 'status') {
            const c = getBackupConfig()
            return sendBtn(statusText(c), settingButtons(c))
        }

        if (sub === 'on' || sub === 'off') {
            const turningOn = sub === 'on'
            setBackupConfig({ on: turningOn })
            if (turningOn) {
                // shuru karein calculate karein se abhi taake nahi seedha bhej raha backup purana
                const fitur = (global.kdb.fitur ||= {})
                fitur.backupLast = Date.now()
                saveDB(global.kdb)
            }
            note = `Auto backup ${turningOn ? 'ON kiya gaya ✅' : 'turned OFF ❌'}.`
        } else if (sub === 'interval') {
            const mnt = parseInterval(args[1])
            if (!mnt) return reply(`Format interval: *${p}setbackup interval 30* (minute), *6j* (ghanta), ya *1h* (din).`)
            if (mnt < INTERVAL_MIN || mnt > INTERVAL_MAX) return reply(`Interval zaroori hai darmiyan ${INTERVAL_MIN} minute pahunch gaya ${fmtInterval(INTERVAL_MAX)}.`)
            setBackupConfig({ intervalMenit: mnt })
            note = `Interval auto backup: har ${fmtInterval(mnt)}.`
        } else if (sub === 'kirim') {
            const targets = args.slice(1)
            if (!targets.length) return reply(`Misaal:\n*${p}setbackup bhejein owner*\n*${p}setbackup bhejein ye*\n*${p}setbackup bhejein 628xxx 628yyy*\n*${p}setbackup bhejein 120363xxx@g.us*`)

            let spec
            if (targets.length === 1 && /^owner$/i.test(targets[0])) spec = 'owner'
            else if (targets.length === 1 && /^(ini|here|chat)$/i.test(targets[0])) spec = [m.isGroup ? jid : (sender || jid)]
            else {
                spec = []
                for (const t of targets) {
                    if (t.includes('@')) spec.push(t)
                    else {
                        const n = normalizeNumber(t)
                        if (n.length < 8) return reply(`Destination ghalat hai: ${t}`)
                        spec.push(`${n}@s.whatsapp.net`)
                    }
                }
            }
            setBackupConfig({ kirimKe: spec })
            note = `Destination pengiriman: ${describeTarget(spec)}.`
        } else if (sub === 'lokal') {
            const v = (args[1] || '').toLowerCase()
            if (!['on', 'off'].includes(v)) return reply(`Misaal: *${p}setbackup local on* ya *off*`)
            setBackupConfig({ simpanLokal: v === 'on' })
            note = `Salinan local ${v === 'on' ? 'ON kiya gaya ✅' : 'turned OFF ❌'}.`
        } else if (sub === 'maks') {
            const n = Math.floor(Number(args[1]))
            if (!Number.isFinite(n) || n < 1 || n > KEEP_MAX) return reply(`Misaal: *${p}setbackup Max 10* (1–${KEEP_MAX})`)
            setBackupConfig({ maksLokal: n })
            note = `Salinan local jo save hota hai: ${n} terakhir.`
        } else if (sub === 'reset') {
            resetBackupConfig()
            note = 'Settings returned ke config.js.'
        } else {
            return reply(
                `*Settings backup database*\n\n` +
                `${p}setbackup — status & Button\n` +
                `${p}setbackup on|off\n` +
                `${p}setbackup interval 30 | 6j | 1h\n` +
                `${p}setbackup bhejein owner | ye | 628xxx | <id group>\n` +
                `${p}setbackup local on|off\n` +
                `${p}setbackup Max 10\n` +
                `${p}setbackup reset`
            )
        }

        const c = getBackupConfig()
        return sendBtn(`${note}\n\n${statusText(c)}`, settingButtons(c))
    }

    // ───────── .listbackup ─────────
    if (command === 'listbackup') {
        const list = listLocalBackups()
        if (!list.length) {
            return sendBtn(`Abhi nahi maujood hai salinan backup server par (${BACKUP_DIR}).`, [quick('💾 Backup Abhi', `${p}backupdb`), quick('⚙️ Settings', `${p}setbackup`)])
        }

        const lines = list.map((b, i) => `${i + 1}. ${b.name}\n    ${wibStamp(b.mtime)} WIB • ${fmtSize(b.size)}`)
        const rows = (cmd) => list.slice(0, 10).map((b, i) => ({
            title: `${i + 1}. ${wibStamp(b.mtime)} WIB`,
            description: `${fmtSize(b.size)} • ${b.name}`.slice(0, 72),
            id: `${p}${cmd} ${b.name}`
        }))

        return sendBtn(
            `*Salinan backup server par (${list.length})*\n\n${lines.join('\n')}` +
            (list.length > 10 ? `\n\nButton sirf show kar raha hai 10 Latest. Jo doosra: *${p}getbackup <no>*` : ''),
            [
                { type: 'single_select', text: '📥 Bhejein File', sections: [{ title: 'Bhejein file backup', rows: rows('getbackup') }] },
                { type: 'single_select', text: '♻️ Restore', sections: [{ title: 'Return karein database se...', rows: rows('restoredb') }] },
                { type: 'single_select', text: '🗑 Delete karein', sections: [{ title: 'Delete karein salinan', rows: rows('delbackup') }] },
                quick('💾 Backup Abhi', `${p}backupdb`),
                quick('⚙️ Settings', `${p}setbackup`)
            ]
        )
    }

    // ───────── .getbackup / .delbackup / .restoredb ─────────
    if (['getbackup', 'delbackup', 'restoredb'].includes(command)) {
        if (!args[0]) {
            const list = listLocalBackups()
            if (!list.length) return reply(`Abhi nahi maujood hai salinan backup server par (${BACKUP_DIR}).`)
            return reply(`Batayein number ya naam filenya, misaal: *${p}${command} 1*\nDekhein list: *${p}listbackup*`)
        }
        const b = resolveBackup(args[0])
        if (!b) return sendBtn('Backup nahi mila.', [quick('📋 List Backup', `${p}listbackup`)])

        if (command === 'getbackup') {
            if (b.size / 1048576 > BACKUP_MAX_MB) return reply(`File ${b.name} sized ${fmtSize(b.size)}, melebihi limit bhejein WhatsApp (${BACKUP_MAX_MB} MB). Lein seedha se folder ${BACKUP_DIR} server par.`)
            try {
                await sendFile(fs.readFileSync(backupPath(b.name)), b.name, `💾 ${b.name}\n${wibStamp(b.mtime)} WIB • ${fmtSize(b.size)}`)
            } catch (e) {
                return reply(`Bhejne mein nakami hui file: ${e.message}`)
            }
            return
        }

        if (command === 'delbackup') {
            deleteLocalBackup(b.name)
            return sendBtn(`Salinan ${b.name} delete kiya gaya.`, [quick('📋 List Backup', `${p}listbackup`)])
        }

        // restoredb: dua step, zaroori hai confirm "ya"
        if ((args[1] || '').toLowerCase() !== 'ya') {
            return sendBtn(
                `⚠️ *Restore database*\n\n` +
                `Source : ${b.name}\n${wibStamp(b.mtime)} WIB • ${fmtSize(b.size)}\n\n` +
                `Data bot abhi (user, group, premium, RPG, Shop, wagera.) hoga CHANGE KIYA JA SAKTA HAI ke sath fill karein backup ye. ` +
                `Condition abhi save hota hai automatic pehle ke taur par salinan *pre-restore* taake sakta hai cancelled.\n\n` +
                `Lanjutkan?`,
                [quick('✅ Ya, Restore', `${p}restoredb ${b.name} ya`), quick('❌ Cancel', `${p}listbackup`)]
            )
        }

        await reply('Merestore database...')
        try {
            const r = await restoreFromZip(fs.readFileSync(backupPath(b.name)))
            return sendBtn(
                `Restore khatam ✅\n\n` +
                `File dipulihkan: ${r.files.join(', ')}\n` +
                `Key data: ${r.keys}${r.media ? `\nMedia: ${r.media}` : ''}\n` +
                (r.safetyName ? `Condition pehle wala save hota hai ke taur par *${r.safetyName}*.\n` : '') +
                `\nRestart bot disarankan taake sab feature read karta hai data nateeja restore.`,
                [quick('🔄 Restart Bot', `${p}restart`), quick('📋 List Backup', `${p}listbackup`)]
            )
        } catch (e) {
            return reply(`Restore nakaam: ${e.message}`)
        }
    }
}

handler.help = ['backupdb', 'backupdb setbackup', 'backupdb listbackup', 'backupdb getbackup', 'backupdb delbackup', 'backupdb restoredb']
handler.tags = ['owner']
handler.command = ['backupdb', 'delbackup', 'getbackup', 'listbackup', 'restoredb', 'setbackup']
handler.owner = true

export default handler
