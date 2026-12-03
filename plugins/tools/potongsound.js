// cr: Abdul MD
// tools/potongsound — ek file: metadata + code feature (gabungan se engine1/plugins/tools/potongsound.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "potongsound",
  "command": [
    "potongsound",
    "cutsound",
    "trimsound",
    "potongvn",
    "cutvn"
  ],
  "category": "tools",
  "desc": "Cut audio ya voice note ke mutabiq Duration jo desired",
  "usage": ".potongsound <awal> <akhir> [fadein|fadeout|fadeall]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/potongsound", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/potongsound.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  const { getContentType } = require("../../lib/baileys-compat.js")
  const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg')
  const ffmpeg = require('fluent-ffmpeg')
  ffmpeg.setFfmpegPath(ffmpegInstaller.path)
  
  function getTempDir() {
      const tmpDir = path.join(process.cwd(), 'tmp')
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true })
      return tmpDir
  }
  
  function getAudioDuration(filePath) {
      return new Promise((resolve, reject) => {
          ffmpeg.ffprobe(filePath, (err, metadata) => {
              if (err) return reject(err)
              const duration = metadata?.format?.duration
              if (!duration) return reject(new Error('Duration nahi mila'))
              resolve(parseFloat(duration))
          })
      })
  }
  
  /**
 * Format second → HH:MM:SS.mmm
 * Example: 3661.5 → "01:01:01.500"
 */
  function formatDuration(seconds) {
      const h   = Math.floor(seconds / 3600)
      const m   = Math.floor((seconds % 3600) / 60)
      const s   = Math.floor(seconds % 60)
      const ms  = Math.round((seconds - Math.floor(seconds)) * 1000)
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`
  }
  
  /**
 * Parse Time se string ke second (float).
 * Support:
 * HH:MM:SS.mmm → jam:minute:second.milidetik
 * MM:SS.mmm → minute:second.milidetik
 * SS.mmm → second.milidetik
 * HH.MM.SS.mmm → dot ke taur par separator (jam.minute.second.milidetik)
 * MM.SS → minute.second (legacy, 2 segmen)
 * Number round → second murni
 *
 * Milidetik: .xxx mein part end (max 3 digit, dipad toh 3)
 */
  function parseTime(input) {
      input = String(input).trim()
  
      // Koshish karein format ke sath colon pehle: HH:MM:SS.mmm / MM:SS.mmm / SS.mmm
      if (input.includes(':')) {
          const parts = input.split(':')
          let totalSec = 0
  
          if (parts.length === 3) {
              // HH:MM:SS.mmm
              const hh = parseFloat(parts[0]) || 0
              const mm = parseFloat(parts[1]) || 0
              const ss = parseFloat(parts[2]) || 0 // ho chuka Included .mmm
              totalSec = hh * 3600 + mm * 60 + ss
          } else if (parts.length === 2) {
              // MM:SS.mmm
              const mm = parseFloat(parts[0]) || 0
              const ss = parseFloat(parts[1]) || 0
              totalSec = mm * 60 + ss
          } else {
              totalSec = parseFloat(parts[parts.length - 1]) || 0
          }
  
          return isNaN(totalSec) ? NaN : totalSec
      }
  
      // Format dot: sakta hai 1, 2, 3, ya 4 segmen
      const dotParts = input.split('.')
      const n = dotParts.length
  
      // 1 segmen → second murni
      if (n === 1) return parseFloat(dotParts[0]) || 0
  
      // 2 segmen → MM.SS (legacy compat)
      if (n === 2) {
          const mm = parseInt(dotParts[0], 10) || 0
          const ss = parseInt(dotParts[1].padEnd(2, '0').slice(0, 2), 10) || 0
          return mm * 60 + ss
      }
  
      // 3 segmen → MM.SS.mmm
      if (n === 3) {
          const mm  = parseInt(dotParts[0], 10) || 0
          const ss  = parseInt(dotParts[1], 10) || 0
          const ms  = parseInt(dotParts[2].padEnd(3, '0').slice(0, 3), 10) || 0
          return mm * 60 + ss + ms / 1000
      }
  
      // 4 segmen → HH.MM.SS.mmm
      if (n === 4) {
          const hh  = parseInt(dotParts[0], 10) || 0
          const mm  = parseInt(dotParts[1], 10) || 0
          const ss  = parseInt(dotParts[2], 10) || 0
          const ms  = parseInt(dotParts[3].padEnd(3, '0').slice(0, 3), 10) || 0
          return hh * 3600 + mm * 60 + ss + ms / 1000
      }
  
      return NaN
  }
  
  /**
 * Size file insaan
 */
  function humanSize(bytes) {
      if (bytes < 1024) return `${bytes} B`
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }
  
  const pluginConfig = {
      name: 'potongsound',
      alias: ['cutsound', 'trimaudio', 'trimsound', 'potongvn', 'cutvn'],
      category: 'tools',
      description: 'Cut audio ya awaz note ke mutabiq Duration jo desired',
      usage: '.potongsound <awal> <akhir> [fadein|fadeout|fadeall]',
      example: '.potongsound 0:30 1:15\n.potongsound 1:20.500 2:45.250 fadein\n.potongsound 0:30 1:15 fadeout\n.potongsound 0:30 1:15 fadeall',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true
  }
  
  const HELP_TEXT = (pref, cmd) =>
      `╭━━━━━━━━━━━━━━━╮\n` +
      `✦ ★ *POTONGSOUND* ☆\n` +
      `├━━━━━━━━━━━━━━━┤\n` +
      `✦ Reply audio/VN + type karein:\n` +
      `✦ *${pref}${cmd} <awal> <akhir> [Option]*\n` +
      `├───────────────┤\n` +
      `✦ *Option Fade (opsional):*\n` +
      `✦ \`fadein\` → fade in mein start (default 500ms)\n` +
      `✦ \`fadeout\` → fade out mein end (default 500ms)\n` +
      `✦ \`fadeall\`      → fade in + out (default 500ms)\n` +
      `✦ \`fadein:300\`   → fade in custom 300ms\n` +
      `✦ \`fadeout:1000\` → fade out custom 1000ms\n` +
      `✦ \`fadeall:750\`  → fade in + out custom 750ms\n` +
      `├───────────────┤\n` +
      `✦ *Format waqt jo supported:*\n` +
      `✦ \`HH:MM:SS.mmm\` → ghanta Complete + milidetik\n` +
      `✦ \`MM:SS.mmm\`    → minute:second.milidetik\n` +
      `✦ \`MM:SS\`        → minute:second\n` +
      `✦ \`SS.mmm\`       → second + milidetik\n` +
      `✦ \`MM.SS\`        → minute.second (legacy)\n` +
      `├───────────────┤\n` +
      `✦ *Misaal:*\n` +
      `✦ \`${pref}${cmd} 0:30 1:15\`\n` +
      `✦ \`${pref}${cmd} 0:30 1:15 fadein\`\n` +
      `✦ \`${pref}${cmd} 0:30 1:15 fadeout:1000\`\n` +
      `✦ \`${pref}${cmd} 0:00:30 1:01:15.500 fadeall:750\`\n` +
      `╰━━━━━━━━━━━━━━━╯\n` +
      `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
  
  async function handler(m, { sock, usedPrefix, command }) {
      try {
          const text = m.args?.join(' ') || m.text || ''
          const args = text.trim().split(/\s+/).filter(Boolean)
  
          const pref = usedPrefix || '.'
          const cmd  = command || pluginConfig.name
  
          // Subcommand: madad
          if (args[0] === 'help' || args[0] === 'bantuan') {
              return m.reply(HELP_TEXT(pref, cmd))
          }
  
          // Check karein zaroori hai reply audio/vn
          const quoted = m.quoted
          if (!quoted) {
              await m.react('❌')
              return m.reply(
                  `╭━━━━━━━━━━━━━━━╮\n` +
                  `✦ ★ *POTONGSOUND* ☆\n` +
                  `├━━━━━━━━━━━━━━━┤\n` +
                  `✦ Reply ke audio ya awaz note pehle ya~\n` +
                  `✦ Type karein *${pref}${cmd} madad* ke liye Guide Complete\n` +
                  `╰━━━━━━━━━━━━━━━╯\n` +
                  `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
              )
          }
  
          const quotedType = quoted.mtype
              || (quoted.message ? getContentType(quoted.message) : null)
              || quoted.type
              || ''
  
          if (!quotedType?.includes('audio')) {
              await m.react('❌')
              return m.reply(
                  `╭━━━━━━━━━━━━━━━╮\n` +
                  `✦ ★ *POTONGSOUND* ☆\n` +
                  `├━━━━━━━━━━━━━━━┤\n` +
                  `✦ Sirf sakta hai istemal hota hai par audio ya awaz note~\n` +
                  `✦ Type paigham Detected: \`${quotedType || 'unknown'}\`\n` +
                  `╰━━━━━━━━━━━━━━━╯\n` +
                  `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
              )
          }
  
          const isVoiceNote = !!(quoted.message?.audioMessage?.ptt)
  
          // Parse subcommand fade — support fadein / fadeout / fadeall / fadein:500 / fadeall:1000
          const FADE_DEFAULT_MS = 500
          const FADE_RE = /^(fadein|fadeout|fadeall)(?::(\d+))?$/i
          const fadeFlagIndex = args.findIndex(a => FADE_RE.test(a))
          let fadeMode     = null
          let fadeMsRaw    = FADE_DEFAULT_MS
          if (fadeFlagIndex !== -1) {
              const match = args[fadeFlagIndex].match(FADE_RE)
              fadeMode    = match[1].toLowerCase()
              fadeMsRaw   = match[2] ? Math.max(50, Math.min(10000, parseInt(match[2], 10))) : FADE_DEFAULT_MS
          }
          const timeArgs     = args.filter((_, i) => i !== fadeFlagIndex)
          const FADE_DUR_USER = fadeMsRaw / 1000  // second ke liye ffmpeg
  
          const doFadeIn  = fadeMode === 'fadein'  || fadeMode === 'fadeall'
          const doFadeOut = fadeMode === 'fadeout' || fadeMode === 'fadeall'
  
          if (timeArgs.length < 2) {
              await m.react('❌')
              return m.reply(HELP_TEXT(pref, cmd))
          }
  
          const startSec = parseTime(timeArgs[0])
          const endSec   = parseTime(timeArgs[1])
  
          if (isNaN(startSec) || isNaN(endSec)) {
              await m.react('❌')
              return m.reply(
                  `╭━━━━━━━━━━━━━━━╮\n` +
                  `✦ ★ *POTONGSOUND* ☆\n` +
                  `├━━━━━━━━━━━━━━━┤\n` +
                  `✦ Format waqt ghalat hai~\n` +
                  `✦ Input start : \`${timeArgs[0]}\`\n` +
                  `✦ Input end: \`${timeArgs[1]}\`\n` +
                  `✦ Type karein *${pref}${cmd} madad* ke liye format jo supported\n` +
                  `╰━━━━━━━━━━━━━━━╯\n` +
                  `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
              )
          }
  
          if (startSec < 0 || startSec >= endSec) {
              await m.react('❌')
              return m.reply(
                  `╭━━━━━━━━━━━━━━━╮\n` +
                  `✦ ★ *POTONGSOUND* ☆\n` +
                  `├━━━━━━━━━━━━━━━┤\n` +
                  `✦ Waqt start zaroori hai zyada chota se waqt end~\n` +
                  `✦ Start : \`${formatDuration(startSec)}\` (${startSec.toFixed(3)}s)\n` +
                  `✦ End : \`${formatDuration(endSec)}\` (${endSec.toFixed(3)}s)\n` +
                  `╰━━━━━━━━━━━━━━━╯\n` +
                  `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
              )
          }
  
          await m.react('⏳')
  
          // Download audio
          const tmpDir    = getTempDir()
          const ts        = Date.now()
          const inputPath = path.join(tmpDir, `ps_in_${ts}.ogg`)
  
          const { buffer: audioBuffer } = await sock.downloadAndSaveMediaMessage(quoted)
          const originalSize = audioBuffer.length
          fs.writeFileSync(inputPath, audioBuffer)
  
          // Read karein Duration asli
          let totalDuration
          try {
              totalDuration = await getAudioDuration(inputPath)
          } catch (e) {
              try { fs.unlinkSync(inputPath) } catch {}
              await m.react('❌')
              return m.reply(
                  `╭━━━━━━━━━━━━━━━╮\n` +
                  `✦ ★ *POTONGSOUND* ☆\n` +
                  `├━━━━━━━━━━━━━━━┤\n` +
                  `✦ Nakaam read karta hai Duration audio~\n` +
                  `✦ Error: ${e.message}\n` +
                  `╰━━━━━━━━━━━━━━━╯\n` +
                  `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
              )
          }
  
          // Validasi range vs Duration asli
          if (startSec >= totalDuration || endSec > totalDuration) {
              try { fs.unlinkSync(inputPath) } catch {}
              await m.react('❌')
              return m.reply(
                  `╭━━━━━━━━━━━━━━━╮\n` +
                  `✦ ★ *POTONGSOUND* ☆\n` +
                  `├━━━━━━━━━━━━━━━┤\n` +
                  `✦ Duration melebihi lamba audio!\n` +
                  `✦ Duration audio : \`${formatDuration(totalDuration)}\`\n` +
                  `✦ Input start : \`${formatDuration(startSec)}\`\n` +
                  `✦ Input end : \`${formatDuration(endSec)}\`\n` +
                  `✦ Make sure karein waqt end ≤ Duration audio~\n` +
                  `╰━━━━━━━━━━━━━━━╯\n` +
                  `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
              )
          }
  
          const cutDuration = endSec - startSec
          const outExt      = isVoiceNote ? 'ogg' : 'mp3'
          const outMime     = isVoiceNote ? 'audio/ogg; codecs=opus' : 'audio/mpeg'
          const outputPath  = path.join(tmpDir, `ps_out_${ts}.${outExt}`)
  
          // Fade duration: istemal karein custom user, lekin clamp max 30% se cutDuration taake nahi overlap
          const FADE_DUR = Math.min(FADE_DUR_USER, cutDuration * 0.30)
  
          await new Promise((resolve, reject) => {
              const cmd = ffmpeg(inputPath)
                  .setStartTime(startSec)
                  .setDuration(cutDuration)
  
              const audioFilters = []
              if (doFadeIn)  audioFilters.push(`afade=t=in:st=0:d=${FADE_DUR.toFixed(4)}`)
              if (doFadeOut) audioFilters.push(`afade=t=out:st=${(cutDuration - FADE_DUR).toFixed(4)}:d=${FADE_DUR.toFixed(4)}`)
  
              if (isVoiceNote) {
                  if (audioFilters.length) cmd.audioFilters(audioFilters)
                  cmd.outputOptions(['-c:a', 'libopus', '-b:a', '64k']).toFormat('ogg')
              } else {
                  if (audioFilters.length) cmd.audioFilters(audioFilters)
                  cmd.outputOptions(['-c:a', 'libmp3lame', '-b:a', '128k']).toFormat('mp3')
              }
  
              cmd.on('end', resolve).on('error', reject).save(outputPath)
          })
  
          const resultBuffer = fs.readFileSync(outputPath)
          const resultSize   = resultBuffer.length
  
          try { fs.unlinkSync(inputPath) } catch {}
          try { fs.unlinkSync(outputPath) } catch {}
  
          await m.react('✅')
  
          const fadeDurActualMs = Math.round(FADE_DUR * 1000)
          const fadeLabel = !fadeMode
              ? '❌ Nahi'
              : fadeMode === 'fadein'  ? `✅ Fade In (${fadeDurActualMs}ms)`
              : fadeMode === 'fadeout' ? `✅ Fade Out (${fadeDurActualMs}ms)`
              : `✅ Fade In + Out (${fadeDurActualMs}ms)`
          const percentCut = ((cutDuration / totalDuration) * 100).toFixed(1)
          const caption =
              `╭━━━━━━━━━━━━━━━╮\n` +
              `✦ ★ *POTONGSOUND* ☆\n` +
              `├━━━━━━━━━━━━━━━┤\n` +
              `✦ *Type* : ${isVoiceNote ? '🎙️ Voice Note' : '🎵 Audio'}\n` +
              `✦ *Format*    : ${outExt.toUpperCase()}\n` +
              `✦ *Fade*      : ${fadeLabel}\n` +
              `├───────────────┤\n` +
              `✦ *Duration Asli* : \`${formatDuration(totalDuration)}\`\n` +
              `✦ *Start Cut* : \`${formatDuration(startSec)}\`\n` +
              `✦ *End Cut* : \`${formatDuration(endSec)}\`\n` +
              `✦ *Nateeja Piece*: \`${formatDuration(cutDuration)}\` (${percentCut}%)\n` +
              `├───────────────┤\n` +
              `✦ *Size Asli* : ${humanSize(originalSize)}\n` +
              `✦ *Size Nateeja*: ${humanSize(resultSize)}\n` +
              `╰━━━━━━━━━━━━━━━╯\n` +
              `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
  
          await sock.sendMessage(m.key.remoteJid, {
              audio: resultBuffer,
              mimetype: outMime,
              ptt: isVoiceNote,
              caption
          }, { quoted: m })
  
      } catch (error) {
          console.error('Potongsound Plugin Error:', error)
          await m.react('❌')
          await m.reply(
              `╭━━━━━━━━━━━━━━━╮\n` +
              `✦ ★ *POTONGSOUND* ☆\n` +
              `├━━━━━━━━━━━━━━━┤\n` +
              `✦ ❌ Koi error aa gaya hai!\n` +
              `✦ ${error.message}\n` +
              `╰━━━━━━━━━━━━━━━╯\n` +
              `「 ᴀᴋᴜ ᴀᴅᴀʟᴀʜ ɪᴅᴏʟ ᴛᴇʀʙᴇsᴀʀ ᴅɪ ᴅᴜɴɪᴀ 」`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
