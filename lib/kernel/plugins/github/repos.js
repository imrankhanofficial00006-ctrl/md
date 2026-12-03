// cr: Abdul MD
// .ghrepos <username> -> 10 repositori Latest user
import { ghGet, ghErrMsg, ghSendButtons } from '../../lib/core/data.js'
import { reactTo } from '../../lib/core/file.js'

let handler = async (m, { sock, text, prefix, command, reply }) => {
    if (!text) return reply(`❌ *Format ghalat hai!*\n\nMisaal: *${prefix}${command} torvalds*`)

    const username = text.trim().split(/\s+/)[0].replace('@', '')
    await reactTo(sock, m, '⏳')
    try {
        const { data: repos } = await ghGet(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`)
        if (!repos?.length) {
            await reactTo(sock, m, '❌')
            return reply(`ℹ️ User *@${username}* nahi rakhta hai repositori Public.`)
        }

        let out = `📦 *REPOSITORI GITHUB: @${username}*\n\nMenampilkan ${repos.length} repositori Latest:\n\n`
        repos.forEach((r, i) => {
            out += `${i + 1}. *${r.name}*\n` +
                `   📝 ${r.description || 'Maujood nahi hai Description'}\n` +
                `   ⭐ ${r.stargazers_count} Stars | 🔀 ${r.forks_count} Forks | 💻 ${r.language || '-'}\n` +
                `   🔗 ${r.html_url}\n\n`
        })

        await ghSendButtons(sock, m, {
            text: out.trim(),
            footer: `Type karein ${prefix}ghclone <owner/repo> ke liye download ZIP repo`,
            buttons: [{ type: 'reply', id: `${prefix}ghclone ${repos[0].full_name}`, text: `📦 Download ${repos[0].name}` }]
        })
        await reactTo(sock, m, '✅')
    } catch (e) {
        console.error('[GHREPOS ERROR]', e?.message || e)
        await reactTo(sock, m, '❌')
        if (e?.response?.status === 404) return reply(`❌ Username GitHub *${username}* nahi mila!`)
        return reply(`❌ Nakaam fetch kar raha hai list repositori: ${ghErrMsg(e)}`)
    }
}

handler.command = ['repos']
handler.help = ['repos']
handler.tags = ['github']

export default handler
