// cr: Abdul MD
import axios from 'axios'

const API = 'https://himalayas.app/jobs/api/search'

const handler = async (m, { sock, jid, text }) => {
    if (!text?.trim()) {
        return sock.sendMessage(jid, {
            text:
`╭─「 Talash karein LOKER 」
│
│ Talash karein lowongan Work remote
│
│ Misaal:
│ .cariloker programmer
│ .cariloker javascript
│ .cariloker web developer
│ .cariloker graphic designer
│ .cariloker customer service
│
╰──────────────`
        }, { quoted: m })
    }

    const keyword = text.trim()

    await sock.sendMessage(jid, {
        text: `🔎 Talash kar raha loker remote ke liye *${keyword}*...`
    }, { quoted: m })

    try {
        const { data } = await axios.get(API, {
            params: {
                q: keyword,
                sort: 'recent',
                page: 1
            },
            timeout: 20000,
            headers: {
                'User-Agent': 'Abdul MD/1.0'
            }
        })

        const jobs = Array.isArray(data?.jobs)
            ? data.jobs
            : []

        if (!jobs.length) {
            return sock.sendMessage(jid, {
                text:
`❌ Nahi mila lowongan ke liye:

🔎 ${keyword}

Koshish karein keyword doosra:
• programmer
• javascript
• frontend
• backend
• designer
• customer service`
            }, { quoted: m })
        }

        const hasil = jobs.slice(0, 10)

        let textOut =
`╭─「 Talash karein LOKER 」
│ 🔎 ${keyword}
│ 🌐 Remote / Work From Home
│ 📋 ${hasil.length} nateeja
╰──────────────

`

        for (let i = 0; i < hasil.length; i++) {
            const job = hasil[i]

            const title =
                job.title ||
                job.name ||
                'Baghair Title'

            const company =
                job.companyName ||
                job.company?.name ||
                'Nahi known'

            const location =
                job.location ||
                job.locationRestrictions?.join(', ') ||
                'Remote'

            let salary = ''

            if (job.salary) {
                salary = `\n│ 💰 ${job.salary}`
            } else if (
                job.minSalary != null ||
                job.maxSalary != null
            ) {
                const min = job.minSalary
                    ? Number(job.minSalary).toLocaleString('id-ID')
                    : '?'

                const max = job.maxSalary
                    ? Number(job.maxSalary).toLocaleString('id-ID')
                    : '?'

                salary = `\n│ 💰 ${min} - ${max}`
            }

            const link =
                job.applicationLink ||
                job.url ||
                job.guid ||
                job.slug

            const url = link
                ? String(link).startsWith('http')
                    ? link
                    : `https://himalayas.app/jobs/${link}`
                : '-'

            textOut +=
`╭─「 ${i + 1} 」
│ 💼 *${title}*
│ 🏢 ${company}
│ 📍 ${location}${salary}
│
│ 🔗 ${url}
╰──────────────

`
        }

        textOut +=
`> Source: Himalayas
> Lowongan remote / work-from-home`

        await sock.sendMessage(jid, {
            text: textOut
        }, { quoted: m })
    } catch (err) {
        console.error('[CARILOKER]', err?.response?.status || err)

        await sock.sendMessage(jid, {
            text:
`❌ Nakaam fetch kar raha hai data loker.

Server Source ho raha nahi sakta hai diakses.
Koshish karein dobara kuch waqt phir.`
        }, { quoted: m })
    }
}

handler.command = ['cariloker']
handler.tags = ['tools']
handler.help = ['cariloker <keyword>']

handler.limit = true

export default handler
