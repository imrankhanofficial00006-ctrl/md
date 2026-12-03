// cr: Abdul MD
// .pushgit <naam-repo>|<true/false> (reply file ZIP) -> upload fill karein ZIP ke repo GitHub
// true = private, false = public. Repo banaya gaya automatic agar abhi nahi maujood hai.
import axios from 'axios'
import AdmZip from 'adm-zip'
import { pickMedia, reactTo } from '../../lib/core/file.js'
import { ghHeaders, ghErrMsg, ghNoToken, ghToken } from '../../lib/core/data.js'

const SKIP = /(^|\/)(__MACOSX|node_modules|\.git)(\/|$)|(^|\/)\.DS_Store$/
const MAX_FILES = 300

let handler = async (m, { sock, text, prefix, command, reply }) => {
    if (!text) {
        return reply(`Reply karein / bhejein file ZIP ke sath caption:\n\n${prefix}${command} naam-repo|true/false\n\nMisaal:\n${prefix}${command} my-bot|true\n\n(true = private, false = public)`)
    }

    const [repoRaw, privRaw] = text.split('|').map(v => v.trim())
    const repoName = (repoRaw || '').replace(/[^a-zA-Z0-9._-]/g, '')
    if (!repoName) return reply('Naam repo nahi ijazat khali!')
    if (!privRaw) return reply('Fill karein true/false ke liye private repo.\nExample: my-bot|true')
    if (!ghToken()) return reply(ghNoToken(prefix))

    const media = pickMedia(m)
    const isZip = media && (/zip/i.test(media.mime) || /\.zip$/i.test(media.node?.fileName || ''))
    if (!isZip) return reply('Meherbani kar ke bhejein ya reply file ZIP pehle!')

    const isPrivate = privRaw.toLowerCase() === 'true'
    const gh = axios.create({ baseURL: 'https://api.github.com', headers: ghHeaders(true), timeout: 30000 })

    await reactTo(sock, m, '⏳')
    try {
        const { data: user } = await gh.get('/user')
        const login = user.login

        let exists = true
        try { await gh.get(`/repos/${login}/${repoName}`) }
        catch (e) { if (e.response?.status === 404) exists = false; else throw e }
        if (!exists) await gh.post('/user/repos', { name: repoName, private: isPrivate, auto_init: true })

        const buf = await media.download()
        if (!Buffer.isBuffer(buf) || !buf.length) throw new Error('File ZIP nakaam downloaded')

        const entries = new AdmZip(buf).getEntries().filter(e => !e.isDirectory)
        let paths = entries.map(e => e.entryName.replace(/\\/g, '/').replace(/^\/+/, ''))
        if (paths.some(p => p.split('/').includes('..'))) throw new Error('ZIP contains path dangerous, rejected')

        // ZIP se "Compress folder" aam taur par ke paas hai ek folder induk: buang taake file maujood hai mein root repo
        const roots = new Set(paths.map(p => p.split('/')[0]))
        const strip = roots.size === 1 && paths.every(p => p.includes('/'))
        const list = entries
            .map((e, i) => ({ e, p: strip ? paths[i].split('/').slice(1).join('/') : paths[i] }))
            .filter(({ p }) => p && !SKIP.test(p))

        if (!list.length) throw new Error('ZIP khali')
        if (list.length > MAX_FILES) throw new Error(`Bohot zyada hai file (${list.length}, Max ${MAX_FILES})`)

        let total = 0
        for (const { e, p } of list) {
            const encoded = encodeURIComponent(p).replace(/%2F/g, '/')
            let sha
            try { sha = (await gh.get(`/repos/${login}/${repoName}/contents/${encoded}`)).data.sha } catch {}
            await gh.put(`/repos/${login}/${repoName}/contents/${encoded}`, {
                message: `Upload via ${global.namebot || 'WhatsApp Bot'}`,
                content: e.getData().toString('base64'),
                ...(sha ? { sha } : {})
            })
            total++
        }

        await reactTo(sock, m, '✅')
        return sock.sendMessage(m.chat, {
            text: `「 PUSH GIT Kamyab 」\n\n📁 Repo: ${login}/${repoName}\n🔒 Private: ${isPrivate}\n📦 Files: ${total}\n🌐 https://github.com/${login}/${repoName}`
        }, { quoted: m })
    } catch (e) {
        console.error('[GHPUSH ERROR]', e?.response?.data || e?.message || e)
        await reactTo(sock, m, '❌')
        return reply(`❌ Error:\n${ghErrMsg(e)}`)
    }
}

handler.command = ['push']
handler.help = ['push']
handler.tags = ['github']

export default handler
