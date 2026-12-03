// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const {
    loadJPM,
    addJob,
    getJob,
    deleteJob,
    deleteAllJobs,
    setEnabled,
    setRunning,
    setTarget,
    setJPMInterval,
    addTargetGroup,
    delTargetGroup
} = require('../../library/jpm')
const { startJPMScheduler, sendJPMJob } = require('../../library/jpmScheduler')
const { parseDurationToken, humanizeMs } = require('../../library/jpmUtils')

function targetLabel(target) {
    return Array.isArray(target) ? `${target.length} group selected` : 'Tamam Group'
}

function statusLabel(db) {
    if (!db.enabled) return 'INACTIVE'
    return db.running ? 'ACTIVE' : 'INSTALLED (dijeda)'
}

async function sendTargetPicker(KUREZA, m, pfx) {
    let allGroups
    try {
        allGroups = await KUREZA.groupFetchAllParticipating()
    } catch (e) {
        return KUREZA.sendMessage(m.chat, { text: 'Nakaam fetch kar raha hai list group.' }, { quoted: m })
    }

    const groupList = Object.values(allGroups || {})
    if (groupList.length === 0) {
        return KUREZA.sendMessage(m.chat, { text: 'Bot abhi nahi Joined Group mein manapun.' }, { quoted: m })
    }

    const db = loadJPM()
    const currentTarget = Array.isArray(db.target) ? db.target : []

    const groupRows = groupList.map((g) => {
        const isSelected = currentTarget.includes(g.id)
        return {
            title: `${isSelected ? '[v]' : '[ ]'} ${g.subject}`,
            id: `${pfx}autojpm target ${isSelected ? 'del' : 'add'} ${g.id}`
        }
    })

    const sections = []
    const chunkSize = 10
    for (let i = 0; i < groupRows.length; i += chunkSize) {
        sections.push({
            title: `Group ${Math.floor(i / chunkSize) + 1}`,
            rows: groupRows.slice(i, i + chunkSize)
        })
    }
    sections.push({
        title: 'Action Doosra',
        rows: [
            { title: 'Run karein ke Sab Group', id: `${pfx}autojpm target all` },
            { title: 'Complete', id: `${pfx}autojpm target done` }
        ]
    })

    return KUREZA.sendMessage(m.chat, {
        image: { url: global.image && global.image.menu },
        caption: `Chunein Group TARGET AUTO JPM\n\n` +
            `Tap naam group ke liye add kar raha/delete kar raha se target.\n` +
            `[v] = ho chuka selected | [ ] = abhi nahi selected\n\n` +
            `Group Selected: ${currentTarget.length}`,
        buttons: [
            {
                buttonId: 'autojpm_target_pilih',
                buttonText: { displayText: 'Select karein Group' },
                type: 4,
                nativeFlowInfo: {
                    name: 'single_select',
                    paramsJson: JSON.stringify({
                        title: 'List Group',
                        sections
                    })
                }
            }
        ],
        headerType: 4,
        viewOnce: true,
        contextInfo: {
            mentionedJid: [m.sender]
        }
    }, { quoted: m })
}

let handler = async (m, { KUREZA, command, text, isCreator, Reply, prefix }) => {
    if (!isCreator) return Reply('Ye Feature sirf Owner ke liye hai Bot!')

    startJPMScheduler(KUREZA)

    const cmd = String(command || '').toLowerCase()
    const pfx = prefix || '.'
    const args = text ? text.trim().split(/\s+/).filter(Boolean) : []

    // ================= ADDJPM =================
    if (cmd === 'addjpm') {
        const quoted = m.quoted ? m.quoted : null
        const quotedMime = quoted ? (quoted.msg || quoted).mimetype || '' : ''
        const isQuotedImage = quoted && /image/.test(quotedMime)

        const pesan = text ? text.trim() : ''
        if (!pesan) {
            return KUREZA.sendMessage(m.chat, {
                text: `Add karein Paigham AUTO JPM\n\n` +
                    `Format:\n${pfx}addjpm <paigham>\n\n` +
                    `Misaal:\n${pfx}addjpm Promo din ye mat pahunch gaya kelewatan!\n\n` +
                    `Sakta hai bhi reply Photo sath sath type karein command upar ke liye bhej raha Photo + caption.\n` +
                    `Interval pengiriman configured ke zariye: ${pfx}autojpm interval <durasi>\nMisaal: ${pfx}autojpm interval 1jam`
            }, { quoted: m })
        }

        let media = null
        if (isQuotedImage) {
            try {
                const buffer = await quoted.download()
                if (buffer) {
                    media = { data: buffer.toString('base64'), mimetype: quotedMime }
                }
            } catch (e) {
                return Reply('Failed! Fetch nahi ho saka Photo jo direply. Dobara try karein.')
            }
        }

        const job = addJob(pesan, m.sender, media)

        if (!loadJPM().enabled) setEnabled(true)
        setRunning(true)

        const dbNow = loadJPM()

        return KUREZA.sendMessage(m.chat, {
            text: `Paigham AUTO JPM Shamil kiya gaya\n\n` +
                `ID: ${job.id}\n` +
                `Paigham: ${pesan}\n` +
                `Foto: ${media ? 'Ya' : 'Nahi'}\n` +
                `Interval: har ${dbNow.intervalLabel}\n` +
                `Target: ${targetLabel(dbNow.target)}\n\n` +
                `Paigham ye automatic bheja gaya Group mein har ${dbNow.intervalLabel}.\n` +
                `Tabdeel karein interval ke sath: ${pfx}autojpm interval <durasi>\n` +
                `Set karein target group ke sath: ${pfx}autojpm target`
        }, { quoted: m })
    }

    // ================= LISTJPM =================
    if (cmd === 'listjpm') {
        const db = loadJPM()
        if (!db.jobs || db.jobs.length === 0) {
            return Reply(`Abhi nahi maujood hai Schedule Auto JPM.\n\nAdd karein ke sath:\n${pfx}addjpm <paigham>`)
        }

        let teks = `List AUTO JPM\n\n`
        teks += `Status: ${statusLabel(db)}\n`
        teks += `Interval: har ${db.intervalLabel}\n`
        teks += `Target: ${targetLabel(db.target)}\n`
        teks += `Total Paigham: ${db.jobs.length}\n\n`

        db.jobs.forEach((job, i) => {
            const sisa = job.nextRun - Date.now()
            const preview = job.text.length > 60 ? job.text.slice(0, 60) + '...' : job.text
            teks += `${i + 1}. ID: ${job.id}\n`
            teks += `   ${job.image ? '[foto]' : '[teks]'} ${preview}\n`
            teks += `   Berikutnya: ${sisa > 0 ? humanizeMs(sisa) + ' lagi' : 'foran'}\n\n`
        })

        teks += `Perintah:\n`
        teks += `${pfx}runjpm <id> - run karein abhi\n`
        teks += `${pfx}deljpm <id> - delete karein paigham\n`
        teks += `${pfx}runjpm all - run karein sab paigham abhi\n`
        teks += `${pfx}autojpm interval <durasi> - tabdeel karein interval`

        const runRows = [{ title: 'Run karein Sab Abhi', id: `${pfx}runjpm all` }]
        db.jobs.forEach((job) => {
            runRows.push({ title: `Run karein #${job.id.slice(-4)}`, id: `${pfx}runjpm ${job.id}` })
        })

        const delRows = db.jobs.map((job) => ({
            title: `Delete karein #${job.id.slice(-4)}`,
            id: `${pfx}deljpm ${job.id}`
        }))

        return KUREZA.sendMessage(m.chat, {
            image: { url: global.image && global.image.menu },
            caption: teks,
            buttons: [
                {
                    buttonId: 'listjpm_pilih',
                    buttonText: { displayText: 'Select karein Action' },
                    type: 4,
                    nativeFlowInfo: {
                        name: 'single_select',
                        paramsJson: JSON.stringify({
                            title: 'Kelola Paigham Auto JPM',
                            sections: [
                                { title: 'Run karein', rows: runRows },
                                { title: 'Delete karein', rows: delRows }
                            ]
                        })
                    }
                }
            ],
            headerType: 4,
            viewOnce: true,
            contextInfo: {
                mentionedJid: [m.sender]
            }
        }, { quoted: m })
    }

    // ================= DELJPM =================
    if (cmd === 'deljpm') {
        if (!args[0]) {
            return Reply(`Daalein ID Schedule!\n\nMisaal: ${pfx}deljpm <id>\nYa: ${pfx}deljpm all (delete karein sab)\n\nDekhein list: ${pfx}listjpm`)
        }

        if (args[0].toLowerCase() === 'all') {
            deleteAllJobs()
            return Reply('Tamam Schedule Auto JPM Success! Delete ho gaya.')
        }

        const ok = deleteJob(args[0])
        if (!ok) return Reply(`Schedule ke sath ID ${args[0]} nahi mila.\n\nDekhein list: ${pfx}listjpm`)
        return Reply(`Schedule ${args[0]} kamyab delete kiya gaya.`)
    }

    // ================= RUNJPM =================
    if (cmd === 'runjpm') {
        if (!args[0]) return Reply(`Daalein ID Schedule ya type karein all.\n\nMisaal: ${pfx}runjpm all`)

        const db = loadJPM()
        if (!db.jobs || db.jobs.length === 0) return Reply('Abhi maujood nahi hai Schedule Auto JPM.')

        await KUREZA.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

        if (args[0].toLowerCase() === 'all') {
            let totalSukses = 0
            let totalGagal = 0
            let totalGrup = 0

            for (const job of db.jobs) {
                const result = await sendJPMJob(KUREZA, job, db.target)
                totalSukses += result.sukses
                totalGagal += result.gagal
                totalGrup = result.total
            }

            await KUREZA.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
            return Reply(`Sab Schedule (${db.jobs.length}) ho chuka executed ke ${totalGrup} group.\nSukses: ${totalSukses} | Nakaam: ${totalGagal}`)
        }

        const job = getJob(args[0])
        if (!job) {
            await KUREZA.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
            return Reply(`Schedule ke sath ID ${args[0]} nahi mila.`)
        }

        const result = await sendJPMJob(KUREZA, job, db.target)
        await KUREZA.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
        return Reply(`Schedule ${job.id} ho chuka executed.\nGroup Sent: ${result.sukses}/${result.total}${result.gagal ? ` (gagal: ${result.gagal})` : ''}`)
    }

    // ================= AUTOJPM =================
    if (cmd === 'autojpm') {
        const sub = (args[0] || '').toLowerCase()
        const db = loadJPM()

        if (!sub) {
            const teksMenu = `AUTO JPM (Schedule Paigham Massal)\n\n` +
                `Feature ye bhej raha paigham (sakta hai + Photo) automatic Group mein taur par berkala baghair tag member.\n\n` +
                `Status: ${statusLabel(db)}\n` +
                `Interval: har ${db.intervalLabel}\n` +
                `Target: ${targetLabel(db.target)}\n` +
                `Paigham Saved: ${db.jobs.length}\n\n` +
                `Ya istemal karein command:\n` +
                `${pfx}addjpm <paigham>\n${pfx}autojpm interval <durasi>\n${pfx}listjpm\n${pfx}deljpm <id>`

            return KUREZA.sendMessage(m.chat, {
                image: { url: global.image && global.image.menu },
                caption: teksMenu,
                buttons: [
                    {
                        buttonId: 'autojpm_menu_pilih',
                        buttonText: { displayText: 'Select karein Action' },
                        type: 4,
                        nativeFlowInfo: {
                            name: 'single_select',
                            paramsJson: JSON.stringify({
                                title: 'Menu Auto JPM',
                                sections: [
                                    {
                                        title: 'Kontrol',
                                        rows: [
                                            { title: 'Enable karein', id: `${pfx}autojpm on` },
                                            { title: 'OFF karein', id: `${pfx}autojpm off` },
                                            { title: 'Continue karein (Start)', id: `${pfx}autojpm start` },
                                            { title: 'Pause (Stop)', id: `${pfx}autojpm stop` }
                                        ]
                                    },
                                    {
                                        title: 'Settings',
                                        rows: [
                                            { title: 'Set karein Target Group', id: `${pfx}autojpm target` },
                                            { title: 'Dekhein Paigham', id: `${pfx}listjpm` }
                                        ]
                                    }
                                ]
                            })
                        }
                    }
                ],
                headerType: 4,
                viewOnce: true,
                contextInfo: {
                    mentionedJid: [m.sender]
                }
            }, { quoted: m })
        }

        if (sub === 'on') {
            setEnabled(true)
            const teksOn = `AUTO JPM ENABLED\n\n` +
                `Abhi meherbani kar ke set karein target pengiriman & interval, phir add karein paigham ke sath:\n` +
                `${pfx}addjpm <paigham>\n\n` +
                `Misaal:\n${pfx}addjpm Promo din ye mat pahunch gaya kelewatan!\n\n` +
                `Interval waqt ye: har ${db.intervalLabel}\nChange karein ke sath: ${pfx}autojpm interval <durasi>`

            return KUREZA.sendMessage(m.chat, {
                image: { url: global.image && global.image.menu },
                caption: teksOn,
                buttons: [
                    {
                        buttonId: 'autojpm_on_pilih',
                        buttonText: { displayText: 'Select karein Target' },
                        type: 4,
                        nativeFlowInfo: {
                            name: 'single_select',
                            paramsJson: JSON.stringify({
                                title: 'Target Pengiriman',
                                sections: [
                                    {
                                        title: 'Target',
                                        rows: [
                                            { title: 'Run karein ke Sab Group', id: `${pfx}autojpm target all` },
                                            { title: 'Chunein Group', id: `${pfx}autojpm target chunein` }
                                        ]
                                    }
                                ]
                            })
                        }
                    }
                ],
                headerType: 4,
                viewOnce: true,
                contextInfo: {
                    mentionedJid: [m.sender]
                }
            }, { quoted: m })
        }

        if (sub === 'off') {
            setEnabled(false)
            return Reply('Auto JPM disabled. Tamam Message stop Sent (data Fixed Saved).')
        }

        if (sub === 'start') {
            if (!db.enabled) return Reply(`Auto JPM abhi nahi on!\n\nEnable karein pehle ke sath: ${pfx}autojpm on`)
            if (!db.jobs || db.jobs.length === 0) return Reply(`Abhi nahi maujood hai paigham!\n\nAdd karein ke sath: ${pfx}addjpm <paigham>`)
            setRunning(true)
            return Reply('Auto JPM continued. Message hoga walking wapas automatically.')
        }

        if (sub === 'stop') {
            setRunning(false)
            return Reply(`Auto JPM dijeda. Pengiriman paigham stop temporary.\n\nUse karein ${pfx}autojpm start ke liye continue kar raha hai.`)
        }

        if (sub === 'status') {
            return Reply(
                `STATUS AUTO JPM\n\n` +
                `On: ${db.enabled ? 'Ya' : 'Nahi'}\n` +
                `Berjalan: ${db.running ? 'Ya' : 'Nahi (dijeda)'}\n` +
                `Interval: har ${db.intervalLabel}\n` +
                `Target: ${targetLabel(db.target)}\n` +
                `Total Paigham: ${db.jobs.length}`
            )
        }

        if (sub === 'interval') {
            const intervalArgs = args.slice(1)
            if (intervalArgs.length === 0) {
                return Reply(
                    `INTERVAL AUTO JPM\n\n` +
                    `Interval waqt ye: har ${db.intervalLabel}\n\n` +
                    `Tabdeel karein ke sath:\n${pfx}autojpm interval <durasi>\n\n` +
                    `Satuan Duration: second/minute/ghanta/din (sakta hai disingkat s/m/j/h)\n` +
                    `Misaal: ${pfx}autojpm interval 1jam`
                )
            }

            const durasi = parseDurationToken(intervalArgs)
            if (!durasi) {
                return Reply(`Format Duration ghalat hai!\n\nMisaal: ${pfx}autojpm interval 1jam\nSatuan: second/minute/ghanta/din (sakta hai disingkat s/m/j/h)`)
            }

            setJPMInterval(durasi.ms, durasi.label)
            return Reply(`Interval Auto JPM tabdeel kiya gaya ban gaya har ${durasi.label}.\n\nValid hai ke liye sab paigham jo ho chuka/hoga shamil kiya gaya.`)
        }

        if (sub === 'target') {
            const targetSub = (args[1] || '').toLowerCase()

            if (!targetSub) return sendTargetPicker(KUREZA, m, pfx)

            if (targetSub === 'all' || targetSub === 'reset') {
                setTarget('all')
                return Reply('Target Auto JPM configured ke Tamam Group.')
            }

            if (targetSub === 'pilih') {
                return sendTargetPicker(KUREZA, m, pfx)
            }

            if (targetSub === 'add' && args[2]) {
                addTargetGroup(args[2])
                return sendTargetPicker(KUREZA, m, pfx)
            }

            if (targetSub === 'del' && args[2]) {
                delTargetGroup(args[2])
                return sendTargetPicker(KUREZA, m, pfx)
            }

            if (targetSub === 'done') {
                const dbDone = loadJPM()
                const total = Array.isArray(dbDone.target) ? dbDone.target.length : 0
                return Reply(`Target Saved: ${total} group selected.\n\nAbhi add karein paigham ke sath:\n${pfx}addjpm <paigham>`)
            }

            return Reply(`Sub command target nahi known.\n\nType karein ${pfx}autojpm target ke liye select kar raha hai group.`)
        }

        return Reply(`Sub command nahi known.\n\nType karein ${pfx}autojpm ke liye dekh raha hai menu Auto JPM.`)
    }
}

handler.command = ['autojpm', 'addjpm', 'listjpm', 'deljpm', 'runjpm']
handler.owner = true

module.exports = handler
