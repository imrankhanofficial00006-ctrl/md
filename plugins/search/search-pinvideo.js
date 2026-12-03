// cr: Abdul MD
// talash/talash-pinvideo — ek file: metadata + code feature (gabungan se engine2/plugins/talash/talash-pinvideo.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "pinterestvideo"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature pinterestvideo (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/search-pinvideo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/search-pinvideo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   🍀 Plugins Pinterest Video
   
   * CR Ponta Sensei
   * CH https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
   * WEB https://api.codeteam.web.id
   
  **/
  
  const { exec } = require("child_process");
  const fs = __hmDef(require("fs"));
  const { promisify } = require("util");
  
  const execAsync = promisify(exec)
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`⚠️ *Istemal ki misaal:*\n${usedPrefix + command} [query]\n\n*Misaal:*\n${usedPrefix + command} anime\n${usedPrefix + command} landscape video\n${usedPrefix + command} cooking tutorial`)
      }
      
      try {
          conn.sendMessage(m.chat, { react: { text: '🕑', key: m.key } });
          
          const query = `${text} video`
          const apiUrl = `https://api.codeteam.web.id/api/v1/pinterest-search?query=${encodeURIComponent(query)}`
          
          const response = await fetch(apiUrl)
          const result = await response.json()
          
          if (!result.status === 'success' || !result.data || result.data.length === 0) {
              return m.reply('❌ *Nahi mila video!* Koshish karein ke sath query doosra.')
          }
          
          const videoItems = result.data.filter(item => 
              item.videoUrl && 
              item.videoUrl.includes('.m3u8') && 
              item.videoUrl !== 'gak ada'
          )
          
          if (videoItems.length === 0) {
              return m.reply('❌ *Video nahi mila!* Nahi maujood hai video .m3u8 mein nateeja talash.')
          }
          
          const randomVideo = videoItems[Math.floor(Math.random() * videoItems.length)]
          
          const tempDir = './tmp'
          if (!fs.existsSync(tempDir)) {
              fs.mkdirSync(tempDir, { recursive: true })
          }
          
          const timestamp = Date.now()
          const outputPath = `${tempDir}/pinvid_${timestamp}.mp4`
          
          const m3u8Url = randomVideo.videoUrl
          
          try {
              const ffmpegCmd = `ffmpeg -y -loglevel error -i "${m3u8Url}" -c copy -bsf:a aac_adtstoasc "${outputPath}"`
              await execAsync(ffmpegCmd)
              
              if (!fs.existsSync(outputPath)) {
                  throw new Error('Video nakaam downloaded')
              }
              
              const caption = `📌 *PINTEREST VIDEO*\n\n` +
                            `*Unwan:* ${randomVideo.title || 'Maujood nahi hai Title'}\n` +
                            `*Uploader:* ${randomVideo.pinner || 'Nahi known'}\n` +
                            `*Username:* ${randomVideo.pinnerUsername || 'Nahi known'}\n` +
                            `*Board:* ${randomVideo.boardName || 'Nahi known'}\n` +
                            `*ID:* ${randomVideo.id}\n\n` +
                            `_Query: ${text}_`
              
              await conn.sendMessage(m.chat, {
                  video: fs.readFileSync(outputPath),
                  caption: caption,
                  fileName: `pinvid_${timestamp}.mp4`,
                  mimetype: 'video/mp4'
              }, { quoted: m })
              
              fs.unlinkSync(outputPath)
              
          } catch (ffmpegError) {
              console.error('FFmpeg error:', ffmpegError)
              
              const fallbackCaption = `🎬 *VIDEO DETAILS*\n\n` +
                                    `*Unwan:* ${randomVideo.title || 'Maujood nahi hai Title'}\n` +
                                    `*Uploader:* ${randomVideo.pinner || 'Nahi known'}\n` +
                                    `*Username:* ${randomVideo.pinnerUsername || 'Nahi known'}\n` +
                                    `*Board:* ${randomVideo.boardName || 'Nahi known'}\n` +
                                    `*Video URL:* ${m3u8Url}\n` +
                                    `*Image:* ${randomVideo.imageUrl}\n` +
                                    `*ID:* ${randomVideo.id}\n\n` +
                                    `_Gagal mengonversi video, neeche diye gaye detailnya_`
              
              conn.sendMessage(m.chat, { react: { text: '', key: m.key } });
              await conn.sendMessage(m.chat, {
                  text: fallbackCaption
              }, { quoted: m })
              
          }
          
      } catch (error) {
          console.error('Error:', error)
          m.reply('❌ *Koi error aa gaya hai!* Process karne mein nakami hui Request. Dobara koshish karein baad mein.')
      }
  }
  
  handler.help = ['pinvid']
  handler.tags = ['search']
  handler.command = /^(pinterestvideo|pinvid)$/i
  handler.limit = true
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
