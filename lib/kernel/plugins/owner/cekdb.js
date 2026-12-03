// cr: Abdul MD
import {
    sqliteInfo, sqliteBiggest, sqliteGroups, sqliteIntegrity, sqliteVerify,
    sqliteFlushForce, sqliteCheckpoint, sqliteVacuum, usingSqlite, DB_FILES
} from '../../lib/db/database.js'
import { fmtSize, wibStamp } from '../../lib/db/backup.js'
import { buttonsToText } from '../../lib/platform/wa.js'

const quick = (text, id) => ({ type: 'reply', text, id })
const onOff = (v) => (v ? 'ON ✅' : 'OFF ❌')
const nf = (n) => Number(n || 0).toLocaleString('id-ID')
const ago = (t) => {
    if (!t) return '-'
    const s = Math.max(0, Math.round((Date.now() - t) / 1000))
    if (s < 60) return `${s} second phir`
    if (s < 3600) return `${Math.round(s / 60)} minute phir`
    if (s < 86400) return `${(s / 3600).toFixed(1)} ghanta phir`
    return `${(s / 86400).toFixed(1)} din phir`
}
const cut = (s, n = 48) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : String(s))

function sectionRingkas(i) {
    const aktif = i.backend === 'sqlite'
    const L = []
    L.push('🗄 *STATUS DATABASE*')
    L.push('')
    L.push(`Backend on : *${String(i.backend).toUpperCase()}* ${aktif ? '✅' : '⚠️ (nahi SQLite)'}`)
    L.push(`Engine : ${i.engine || '-'}`)
    L.push(`File          : ${i.file}`)
    L.push(`Size db : ${fmtSize(i.fileSize)}`)
    L.push(`File WAL      : ${fmtSize(i.walSize)}`)
    L.push(`File SHM      : ${fmtSize(i.shmSize)}`)
    L.push(`Aakhri tabdeel karein : ${i.fileMtime ? `${wibStamp(i.fileMtime)} WIB (${ago(i.fileMtime)})` : '-'}`)
    if (aktif) {
        L.push(`Total Row kv: ${nf(i.totalRows)}`)
        L.push(`Cache hash    : ${nf(i.hashRows)} Row`)
    }
    L.push('')
    L.push('💾 *Storage*')
    L.push(`Antrean likhein : ${i.pendingWrite ? 'maujood hai (waiting flush)' : 'empty'}`)
    L.push(`Flush kamyab  : ${nf(i.stat.flushes)}x`)
    L.push(`Flush aakhri: ${ago(i.stat.lastOkAt)}${i.stat.lastOkAt ? ` • ${i.stat.lastMs} ms • +${nf(i.stat.lastUp)} ubah/${nf(i.stat.lastDel)} delete karein` : ''}`)
    L.push(`Error save karein  : ${nf(i.stat.errors)}${i.stat.lastErr ? `\n  ↳ ${i.stat.lastErr} (${ago(i.stat.lastErrAt)})` : ''}`)
    if (!aktif) {
        L.push('')
        L.push('⚠️ Bot ho raha use karta hai JSON. Check karein `.cekdb setting` ke liye alasannya.')
    }
    return L.join('\n')
}

function sectionSetting(i) {
    const L = []
    L.push('⚙️ *SETTINGS DATABASE*')
    L.push('')
    L.push('*config.js*')
    L.push(`global.dbEngine      : ${i.engineSetting}`)
    L.push(`global.hanyaTerdaftar: ${onOff(i.hanyaTerdaftar)}`)
    L.push('')
    L.push('*Lingkungan*')
    L.push(`Node.js        : ${i.node}`)
    L.push(`node:sqlite    : ${i.nodeSqlite ? 'Available ✅' : 'maujood nahi hai ❌'}`)
    L.push(`better-sqlite3 : ${i.betterSqlite ? 'Installed ✅' : 'maujood nahi hai ❌'}`)
    L.push(`Folder database: ${i.dir}`)
    L.push(`Folder sakta hai likha gaya: ${i.dirWritable ? 'ya ✅' : 'NAHI ❌'}`)
    if (i.pragmas) {
        const p = i.pragmas
        const pageBytes = Number(p.page_size) * Number(p.page_count)
        const freeBytes = Number(p.page_size) * Number(p.freelist_count)
        L.push('')
        L.push('*PRAGMA SQLite*')
        L.push(`journal_mode   : ${p.journal_mode}`)
        L.push(`synchronous    : ${p.synchronous} (${{ 0: 'OFF', 1: 'NORMAL', 2: 'FULL', 3: 'EXTRA' }[p.synchronous] ?? '?'})`)
        L.push(`busy_timeout   : ${p.busy_timeout} ms`)
        L.push(`wal_autocheckpt: ${p.wal_autocheckpoint} Page`)
        L.push(`encoding       : ${p.encoding}`)
        L.push(`user_version   : ${p.user_version}`)
        L.push(`page_size      : ${nf(p.page_size)} B`)
        L.push(`page_count     : ${nf(p.page_count)} (${fmtSize(pageBytes)})`)
        L.push(`freelist_count : ${nf(p.freelist_count)} (${fmtSize(freeBytes)} sakta hai dipadatkan)`)
    }
    L.push('')
    L.push('*Struktur*')
    if (i.tables.length) for (const t of i.tables) L.push(`• ${t.type}: ${t.name}`)
    else L.push('• (maujood nahi hai / SQLite Active nahi hai)')
    L.push('')
    L.push('*Skema:* kv(f, p, t, v) — f=file logis, p=path JSON, t=o/v, v=fill karein JSON')
    return L.join('\n')
}

function sectionTabel(i, groups) {
    const L = []
    L.push('📚 *FILL KAREIN DATABASE*')
    L.push('')
    L.push('*Per file logis (di SQLite)*')
    if (i.perFile.length) {
        for (const r of i.perFile) L.push(`• ${r.f}: ${nf(r.rows)} Row • ${fmtSize(Number(r.bytes))}`)
    } else L.push('• (empty)')
    L.push('')
    L.push('*Mein Memory (global.kdb)*')
    for (const m of i.memory) L.push(`• ${m.name}: ${m.keys} key`)
    L.push('')
    L.push('*Function har file*')
    for (const [name, { desc }] of Object.entries(DB_FILES)) L.push(`• ${name}: ${cut(desc, 90)}`)
    if (groups.length) {
        L.push('')
        L.push('*Group data Biggest*')
        for (const g of groups.slice(0, 12)) L.push(`• ${g.key}: ${nf(g.rows)} Row • ${fmtSize(g.bytes)}`)
    }
    L.push('')
    L.push('*File JSON purana*')
    const adaJson = i.jsonFiles.filter((f) => f.size)
    if (adaJson.length) for (const f of adaJson) L.push(`• ${f.file}: ${fmtSize(f.size)} (${ago(f.mtime)})`)
    else L.push('• maujood nahi hai (ho chuka dipindah ke SQLite)')
    if (i.archived.length) {
        L.push('')
        L.push(`*Archive pehle migrasi* (${i.archived.length} file)`)
        for (const a of i.archived.slice(0, 8)) L.push(`• ${cut(a.name, 60)} • ${fmtSize(a.size)}`)
    }
    return L.join('\n')
}

function sectionBesar(rows) {
    const L = ['🐘 *BARIS TERBESAR*', '']
    if (!rows.length) L.push('(kosong)')
    rows.forEach((r, n) => L.push(`${n + 1}. ${r.f} ${cut(r.p, 52)}\n    ${fmtSize(Number(r.bytes))}`))
    return L.join('\n')
}

function sectionCek(r) {
    return [
        `🔎 *${r.mode.toUpperCase()}*`,
        '',
        `Nateeja : ${r.ok ? 'OK, maujood nahi hai kerusakan ✅' : 'MAUJOOD HAI ISSUE ❌'}`,
        `Waqt : ${r.ms} ms`,
        ...(r.ok ? [] : ['', ...r.result.map((x) => `• ${cut(x, 100)}`), '', 'Saran: .backupdb sekarang, lalu pertimbangkan .restoredb dari backup terakhir.'])
    ].join('\n')
}

let handler = async (m, { sock, jid, text, reply, usedPrefix, prefix }) => {
    if (m.fromMe && m.isGroup) return
    const p = usedPrefix ?? prefix ?? '.'
    const args = String(text || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
    const sub = args[0] || 'Compact'

    const sendBtn = async (body, buttons) => {
        try {
            return await sock.sendButtons(jid, { text: body, footer: global.namebot || 'Abdul MD', buttons }, { quoted: m })
        } catch {
            const extra = buttonsToText(buttons)
            return reply(extra ? `${body}\n\n${extra}` : body)
        }
    }
    const menuButtons = [
        quick('⚙️ Setting', `${p}cekdb setting`),
        quick('📚 Fill karein', `${p}cekdb Table`),
        quick('🔎 Check karein Integritas', `${p}cekdb check karein`),
        quick('🔄 Sinkron', `${p}cekdb sync`)
    ]

    try {
        if (sub === 'ringkas' || sub === 'status' || sub === 'info') {
            return sendBtn(sectionRingkas(sqliteInfo()), menuButtons)
        }
        if (sub === 'setting' || sub === 'config' || sub === 'pragma') {
            return sendBtn(sectionSetting(sqliteInfo()), [quick('🗄 Status', `${p}cekdb`), quick('📚 Fill karein', `${p}cekdb Table`)])
        }
        if (sub === 'tabel' || sub === 'isi' || sub === 'data') {
            return sendBtn(sectionTabel(sqliteInfo(), sqliteGroups()), [quick('🐘 Biggest', `${p}cekdb bada`), quick('🗄 Status', `${p}cekdb`)])
        }
        if (sub === 'besar' || sub === 'top') {
            return sendBtn(sectionBesar(sqliteBiggest(Number(args[1]) || 10)), [quick('📚 Fill karein', `${p}cekdb Table`)])
        }

        // sisanya sirf bermakna agar SQLite on
        if (!usingSqlite()) {
            return reply('SQLite ho raha Active nahi hai (bot use karta hai JSON), toh ye Command nahi kar sakte used.\nCheck karein alasannya ke zariye `' + p + 'cekdb setting`.')
        }

        if (sub === 'cek' || sub === 'check' || sub === 'integrity') {
            await reply(args[1] === 'full' ? 'Running integrity_check (sakta agak purana)...' : 'Running quick_check...')
            const r = sqliteIntegrity(args[1] === 'full')
            return sendBtn(sectionCek(r), args[1] === 'full' ? [quick('🗄 Status', `${p}cekdb`)] : [quick('🔬 Check karein Full', `${p}cekdb check karein full`), quick('🗄 Status', `${p}cekdb`)])
        }
        if (sub === 'sync' || sub === 'verify') {
            await reply('Save kar raha hai antrean phir membandingkan Memory ke sath fill karein file...')
            const r = sqliteVerify()
            return sendBtn(
                `🔄 *SINKRONISASI*\n\nMemory vs file ${r.sama ? 'SAMA ✅' : 'DIFFERENT ⚠️'}\nWaktu: ${r.ms} ms` +
                (r.sama ? '' : '\n\nMaujood hai data mein Memory jo abhi nahi/nahi sama mein disk. Try karein `' + p + 'cekdb save karein`, phir repeat karein. Agar Fixed farq, check karein `' + p + 'cekdb status` part Error save karein.'),
                [quick('💾 Save karein Abhi', `${p}cekdb save karein`), quick('🗄 Status', `${p}cekdb`)]
            )
        }
        if (sub === 'simpan' || sub === 'flush' || sub === 'save') {
            const r = sqliteFlushForce()
            return sendBtn(`💾 Data Saved ke SQLite (${r.ms} ms).`, [quick('🔄 Sinkron', `${p}cekdb sync`), quick('🗄 Status', `${p}cekdb`)])
        }
        if (sub === 'checkpoint' || sub === 'wal') {
            const r = sqliteCheckpoint()
            return sendBtn(`🧹 *WAL checkpoint*\n\nSize WAL: ${fmtSize(r.before)} → ${fmtSize(r.after)}\nBusy: ${r.busy ?? '-'} • log: ${r.log ?? '-'} • Recorded: ${r.checkpointed ?? '-'}`, [quick('🗄 Status', `${p}cekdb`)])
        }
        if (sub === 'vacuum' || sub === 'rapikan') {
            if (args[1] !== 'ya') {
                const i = sqliteInfo()
                const free = Number(i.pragmas?.page_size) * Number(i.pragmas?.freelist_count)
                return sendBtn(
                    `⚠️ *VACUUM database*\n\nOrganize karein repeat file haimiya.db taake ukurannya solid.\nSize abhi: ${fmtSize(i.fileSize + i.walSize)}\nSpace khali jo sakta hai dipadatkan: ${fmtSize(free)}\n\nZaroorat hai Space disk sebesar file database aur bot sempat stop merespons thora. Disarankan run karein \`${p}backupdb\` pehle.\n\nContinue karein?`,
                    [quick('✅ Ya, Rapikan', `${p}cekdb vacuum ya`), quick('💾 Backup Pehle', `${p}backupdb`), quick('❌ Cancel', `${p}cekdb`)]
                )
            }
            await reply('Merapikan database...')
            const r = sqliteVacuum()
            return sendBtn(`✅ *VACUUM khatam*\n\nSize: ${fmtSize(r.before)} → ${fmtSize(r.after)}`, [quick('🗄 Status', `${p}cekdb`)])
        }
        if (sub === 'semua' || sub === 'full' || sub === 'all') {
            const i = sqliteInfo()
            const chk = sqliteIntegrity(false)
            const v = sqliteVerify()
            const body = [
                sectionRingkas(i),
                sectionSetting(i),
                sectionTabel(i, sqliteGroups()),
                sectionBesar(sqliteBiggest(5)),
                sectionCek(chk),
                `🔄 Memory vs file: ${v.sama ? 'SAMA ✅' : 'DIFFERENT ⚠️'} (${v.ms} ms)`
            ].join('\n\n━━━━━━━━━━━━━━\n\n')
            // paigham dipecah taake nahi guzar kar limit lamba WhatsApp
            const parts = body.match(/[\s\S]{1,3500}(?:\n|$)/g) || [body]
            for (const part of parts) await reply(part.trimEnd())
            return
        }

        return sendBtn(
            `Sub-command nahi known: *${sub}*\n\n` +
            `*${p}cekdb* — summary\n*${p}cekdb setting* — settings & PRAGMA\n*${p}cekdb Table* — fill karein per file\n*${p}cekdb bada [n]* — Row Biggest\n` +
            `*${p}cekdb check karein [full]* — check karein kerusakan\n*${p}cekdb sync* — bandingkan Memory & disk\n*${p}cekdb save karein* — paksa save karein\n` +
            `*${p}cekdb checkpoint* — rapikan WAL\n*${p}cekdb vacuum* — padatkan file\n*${p}cekdb sab* — Report Complete`,
            menuButtons
        )
    } catch (e) {
        return reply(`Nakaam: ${e.message}`)
    }
}

handler.help = ['cekdb', 'cekdb setting', 'cekdb Table', 'cekdb bada', 'cekdb check karein', 'cekdb sync', 'cekdb save karein', 'cekdb checkpoint', 'cekdb vacuum', 'cekdb semua']
handler.tags = ['owner']
handler.command = ['cekdb', 'dbinfo', 'cekdatabase', 'statusdb']
handler.owner = true

export default handler
