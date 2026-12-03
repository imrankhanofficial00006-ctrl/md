// cr: Abdul MD
// .ghtoken -> info Account & Remaining kuota API se token GitHub milikmu
import { ghGet, ghNoToken, ghSendButtons, ghToken } from '../../lib/core/data.js'
import { reactTo } from '../../lib/core/file.js'

let handler = async (m, { sock, prefix, reply }) => {
    if (!ghToken()) return reply(ghNoToken(prefix))

    await reactTo(sock, m, '⏳')
    try {
        const { data: user } = await ghGet('https://api.github.com/user')
        const { data: rate } = await ghGet('https://api.github.com/rate_limit')
        const core = rate.resources.core
        const resetAt = new Date(core.reset * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

        await ghSendButtons(sock, m, {
            image: user.avatar_url,
            text:
                `🔑 *GITHUB AUTHENTICATED TOKEN INFO*\n\n` +
                `👤 *Token Owner:* ${user.name || user.login} (@${user.login})\n` +
                `📧 *Email:* ${user.email || '-'}\n` +
                `📦 *Public Repos:* ${user.public_repos}\n` +
                `🔒 *Private Repos:* ${user.total_private_repos || 0}\n` +
                `👥 *Followers:* ${user.followers} | *Following:* ${user.following}\n\n` +
                `📊 *API RATE LIMIT:*\n` +
                `• Limit: *${core.limit} req/ghanta*\n` +
                `• Remaining: *${core.remaining} req*\n` +
                `• Reset: *${resetAt}*`,
            footer: `${global.namebot || 'Bot'} • GitHub Token`,
            buttons: [
                { type: 'url', url: user.html_url, text: '🌐 Kholein Profile GitHub' },
                { type: 'reply', id: `${prefix}ghrepos ${user.login}`, text: '📦 Dekhein Repositories' }
            ]
        })
        await reactTo(sock, m, '✅')
    } catch (e) {
        console.error('[GHTOKEN ERROR]', e?.message || e)
        await reactTo(sock, m, '❌')
        return reply(`❌ Token GitHub ghalat ya Expired!\nError: ${e?.response?.data?.message || e?.message || 'Unauthorized'}`)
    }
}

handler.command = ['token']
handler.help = ['token']
handler.tags = ['github']

export default handler
