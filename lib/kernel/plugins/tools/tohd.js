// cr: Abdul MD
import fs from 'fs'
import os from 'os'
import path from 'path'
import { execFile } from 'child_process'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

const react = (sock, m, text) => sock.sendMessage(m.chat, { react: { text, key: m.key } }).catch(() => null)

let handler = async (m, { sock, reply, example }) => {
    if (!m.quoted) return example('ke sath reply video ya Document (Photo/video)')

    const q = m.quoted
    const isVideo = q.mtype === 'videoMessage'

    if (q.mtype !== 'documentMessage' && !isVideo) {
        return reply(' Reply video, ya file Photo/video jo bheja gaya mein Shape *Document*!')
    }

    const mime = (q.msg || q).mimetype || (isVideo ? 'video/mp4' : '')

    if (!mime.includes('image') && !mime.includes('video')) {
        return reply(' Document jo direply nahi hai format Photo ya video!')
    }

    await react(sock, m, '⏳')
    reply(global.mess.wait)

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const tempIn = path.join(os.tmpdir(), `swhd_in_${id}.mp4`)
    const tempOut = path.join(os.tmpdir(), `swhd_out_${id}.mp4`)

    try {
        const buffer = await q.download()
        if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Download karne mein nakami hui Document')

        if (mime.includes('image')) {
            await sock.sendMessage(m.chat, {
                image: buffer,
                caption: `乂  *SW HD*\n\nReady mein-forward ke status WhatsApp!`
            }, { quoted: m })
        } else {
            fs.writeFileSync(tempIn, buffer)

            await execFileAsync('ffmpeg', [
                '-y', '-i', tempIn,
                '-c:v', 'libx264', '-crf', '20', '-preset', 'slow',
                '-c:a', 'aac', '-b:a', '128k',
                '-vf', "scale='min(720,iw)':-2",
                '-pix_fmt', 'yuv420p',
                tempOut
            ])

            await sock.sendMessage(m.chat, {
                video: fs.readFileSync(tempOut),
                caption: `乂 *Process mein complete karein*`
            }, { quoted: m })
        }

        await react(sock, m, '')
    } catch (e) {
        console.error('[SWHD ERROR]', e)
        await react(sock, m, '')
        reply(' Koi error aa gaya hai waqt processing Document.')
    } finally {
        for (const f of [tempIn, tempOut]) fs.promises.unlink(f).catch(() => null)
    }
}

handler.command = ['tohd']
handler.help = ['tohd <reply video / dokumen foto/video>']
handler.tags = ['tools']
handler.register = true

export default handler