// cr: Abdul MD
// ───────── sticker ─────────
// Dipecah se plugins/sticker/sticker.js (pehle digabung ke sath feature doosra mein ek file)

import { config, te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import fs from 'fs'
import path from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'
import { ffmpeg } from '../../lib/services/scraper.js'

const _sticker = (() => {
const execAsync = promisify(exec)


const pluginConfig = {
    name: 'sticker',
    alias: ['s', 'stiker'],
    category: 'sticker',
    description: 'Bana raha sticker se tasveer/video ke sath Option crop/resize',
    usage: '.sticker [--crop] [--resize WxH] [--circle] [--rounded]',
    example: '.sticker --crop\n.s --resize 256x256\n.Sticker --circle',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

function parseOptions(args) {
    const options = {
        crop: false,
        resize: null,
        circle: false,
        rounded: false,
        packname: null,
        author: null
    }

    for (let i = 0; i < args.length; i++) {
        const arg = args[i]
        if (arg === '--crop' || arg === '-c') {
            options.crop = true
        } else if (arg === '--resize' || arg === '-r') {
            if (args[i + 1] && /^\d+x\d+$/i.test(args[i + 1])) {
                options.resize = args[i + 1]
                i++
            }
        } else if (arg === '--circle') {
            options.circle = true
        } else if (arg === '--rounded') {
            options.rounded = true
        } else if (!arg.startsWith('-') && !options.packname) {
            options.packname = arg
        } else if (!arg.startsWith('-') && options.packname && !options.author) {
            options.author = arg
        }
    }

    return options
}

async function processImage(inputPath, outputPath, options) {
    let filters = []

    if (options.resize) {
        const [width, height] = options.resize.split('x').map(Number)
        filters.push(`scale=${width}:${height}:force_original_aspect_ratio=decrease`)
        filters.push(`pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=0x00000000`)
    }

    if (options.crop) {
        filters.push(`crop='min(iw,ih)':'min(iw,ih)'`)
        filters.push(`scale=512:512`)
    }

    if (options.circle) {
        filters.push(`format=rgba`)
        filters.push(`geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(gt(pow(X-W/2,2)+pow(Y-H/2,2),pow(min(W,H)/2,2)),0,255)'`)
    }

    if (options.rounded) {
        const radius = 50
        filters.push(`format=rgba`)
        filters.push(`geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lt(X,${radius})*lt(Y,${radius})*gt(pow(${radius}-X,2)+pow(${radius}-Y,2),pow(${radius},2)),0,if(gt(X,W-${radius})*lt(Y,${radius})*gt(pow(X-W+${radius},2)+pow(${radius}-Y,2),pow(${radius},2)),0,if(lt(X,${radius})*gt(Y,H-${radius})*gt(pow(${radius}-X,2)+pow(Y-H+${radius},2),pow(${radius},2)),0,if(gt(X,W-${radius})*gt(Y,H-${radius})*gt(pow(X-W+${radius},2)+pow(Y-H+${radius},2),pow(${radius},2)),0,255))))'`)
    }

    if (filters.length === 0) {
        fs.copyFileSync(inputPath, outputPath)
        return
    }

    const filterStr = filters.join(',')
    await execAsync(`ffmpeg -i "${inputPath}" -vf "${filterStr}" -y "${outputPath}"`)
}

async function processVideo(inputPath, outputPath, options) {
    let filters = []

    if (options.resize) {
        const [width, height] = options.resize.split('x').map(Number)
        filters.push(`scale=${width}:${height}:force_original_aspect_ratio=decrease`)
        filters.push(`pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black`)
    }

    if (options.crop) {
        filters.push(`crop='min(iw,ih)':'min(iw,ih)'`)
        filters.push(`scale=512:512`)
    }

    if (filters.length === 0) {
        fs.copyFileSync(inputPath, outputPath)
        return
    }

    const filterStr = filters.join(',')
    await execAsync(`ffmpeg -i "${inputPath}" -vf "${filterStr}" -c:a copy -y "${outputPath}"`)
}

async function handler(m, { sock, config: botConfig }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
    const isVideo = m.isVideo || (m.quoted && m.quoted.type === 'videoMessage')

    if (!isImage && !isVideo) {
        await m.reply(
            `🖼️ *sᴛɪᴄᴋᴇʀ ᴍᴀᴋᴇʀ*\n\n` +
            `Bhejein/reply tasveer ya video ke sath caption:\n` +
            `\`${m.prefix}sticker\`\n\n` +
            `*ᴏᴘsɪ:*\n` +
            `> \`--crop\` - Crop toh Box\n` +
            `> \`--resize WxH\` - Resize ke Size\n` +
            `> \`--circle\` - Shape circle\n` +
            `> \`--rounded\` - Angle melengkung\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}sticker --crop\`\n` +
            `> \`${m.prefix}sticker --resize 256x256\`\n` +
            `> \`${m.prefix}sticker --circle\`\n` +
            `> \`${m.prefix}sticker PackName Author\``
        )
        return
    }

    await m.react('🕕')

    const options = parseOptions(m.args || [])

    try {
        let buffer
        if (m.quoted && m.quoted.isMedia) {
            buffer = await m.quoted.download()
        } else if (m.isMedia) {
            buffer = await m.download()
        }

        if (!buffer) {
            await m.reply('❌ Nakaam downloading media!')
            await m.react('❌')
            return
        }

        if (isVideo) {
            const tempDir = path.join(process.cwd(), 'database', 'tmp')
            if (!fs.existsSync(tempDir)) {
                fs.mkdirSync(tempDir, { recursive: true })
            }

            const tempVideo = path.join(tempDir, `duration_check_${Date.now()}.mp4`)
            fs.writeFileSync(tempVideo, buffer)

            try {
                const { stdout } = await execAsync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${tempVideo}"`)
                const duration = parseFloat(stdout.trim())

                if (duration > 10) {
                    await m.reply(`❌ Video bohot lamba hai!\n\n> Duration: ${duration.toFixed(1)} second\n> Max: 10 second`)
                    await m.react('☢')
                    if (fs.existsSync(tempVideo)) fs.unlinkSync(tempVideo)
                    return
                }
            } catch (e) {}

            if (fs.existsSync(tempVideo)) fs.unlinkSync(tempVideo)
        }

        const packname = options.packname || botConfig.sticker?.packname || botConfig.bot?.name || 'Bot'
        const author = options.author || botConfig.sticker?.author || botConfig.owner?.name || 'Bot'

        const hasProcessing = options.crop || options.resize || options.circle || options.rounded

        if (hasProcessing) {
            const tempDir = path.join(process.cwd(), 'database', 'tmp')
            if (!fs.existsSync(tempDir)) {
                fs.mkdirSync(tempDir, { recursive: true })
            }

            const ext = isVideo ? 'mp4' : 'png'
            const inputPath = path.join(tempDir, `sticker_in_${Date.now()}.${ext}`)
            const outputPath = path.join(tempDir, `sticker_out_${Date.now()}.${ext}`)

            fs.writeFileSync(inputPath, buffer)

            try {
                if (isImage) {
                    await processImage(inputPath, outputPath, options)
                } else if (isVideo) {
                    await processVideo(inputPath, outputPath, options)
                }
                buffer = fs.readFileSync(outputPath)
            } catch (e) {}

            if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath)
            if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath)
        }

        if (isImage) {
            await sock.sendImageAsSticker(m.chat, buffer, m, { packname, author })
        } else if (isVideo) {
            await sock.sendVideoAsSticker(m.chat, buffer, m, { packname, author })
        }

        await m.react('✅')
    } catch (error) {
        m.reply(te(m.prefix, m.command, m.pushName))
        await m.react('❌')
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_sticker.tags = ['sticker']   // category menu (pehle se mergePlugins)

// ek command = naam file; command doosra toh sub-command
export default oneCommand(_sticker, 'sticker')
