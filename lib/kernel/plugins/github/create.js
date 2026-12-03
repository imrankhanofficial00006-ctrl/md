// cr: Abdul MD
// .ghcreate <naam> [public|private]  -> banayein repositori naya
import axios from 'axios'
import { ghHeaders, ghErrMsg, ghNoToken, ghSendButtons, ghToken } from '../../lib/core/data.js'
import { reactTo } from '../../lib/core/file.js'

let handler = async (m, { sock, text, prefix, command, reply }) => {
    if (!ghToken()) return reply(ghNoToken(prefix))

    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    if (!args[0]) return reply(`❌ *Format ghalat hai!*\n\nMisaal: *${prefix}${command} my-new-bot public*\nya *${prefix}${command} my-secret-project private*`)

    const repoName = args[0].replace(/[^a-zA-Z0-9._-]/g, '')
    if (!repoName) return reply('❌ Naam repo ghalat hai.')
    const isPrivate = (args[1] || '').toLowerCase() === 'private'

    await reactTo(sock, m, '⏳')
    try {
        const { data } = await axios.post('https://api.github.com/user/repos', {
            name: repoName,
            description: `Repository created via ${global.namebot || 'WhatsApp Bot'}`,
            private: isPrivate,
            auto_init: true
        }, { headers: ghHeaders(true), timeout: 20000 })

        await ghSendButtons(sock, m, {
            text:
                `✅ *REPOSITORI GITHUB Kamyab Banaya gaya!*\n\n` +
                `• *Naam Repo:* ${data.name}\n` +
                `• *Full Name:* ${data.full_name}\n` +
                `• *Type:* ${data.private ? '🔒 Private' : '🌐 Public'}\n` +
                `• *Default Branch:* ${data.default_branch}\n` +
                `• *Clone URL:* ${data.clone_url}\n` +
                `• *Web URL:* ${data.html_url}`,
            footer: `${global.namebot || 'Bot'} • GitHub API Manager`,
            buttons: [
                { type: 'url', url: data.html_url, text: '🌐 Kholein Repository' },
                { type: 'reply', id: `${prefix}ghclone ${data.full_name}`, text: '📦 Download ZIP' }
            ]
        })
        await reactTo(sock, m, '✅')
    } catch (e) {
        console.error('[GHCREATE ERROR]', e?.response?.data || e?.message || e)
        await reactTo(sock, m, '❌')
        return reply(`❌ Nakaam bana raha repositori GitHub!\nReason: ${ghErrMsg(e)}`)
    }
}

handler.command = ['create']
handler.help = ['ghcreate <nama> [public|private]']
handler.tags = ['github']

export default handler
