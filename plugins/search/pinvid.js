// cr: Abdul MD
// talash/pinvid — ek file: metadata + code feature (gabungan se engine3/plugins/talash/pinvid.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pinvid",
  "command": [
    "pinvid",
    "pinvideo",
    "pinterestv",
    "pinv"
  ],
  "category": "search",
  "desc": "Search video Pinterest (album)",
  "usage": ".pinvid <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/pinvid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pinvid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const crypto = __hmDef(require("crypto"));
  const { generateWAMessage, generateWAMessageFromContent, jidNormalizedUser } = require("../../lib/ext/src/lib/baileys.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const execAsync = promisify(exec);
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
    name: "pinvid",
    alias: ["pinvideo", "pinterestv", "pinv"],
    category: "search",
    description: "Talash video Pinterest (album)",
    usage: ".pinvid <query>",
    example: ".pinvid anime",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 2,
    isEnabled: true,
  };
  
  async function convertM3u8ToMp4(m3u8Url, outputPath) {
    const cmd = `ffmpeg -y -i "${m3u8Url}" -c copy -bsf:a aac_adtstoasc "${outputPath}"`;
    await execAsync(cmd, { timeout: 120000 });
    return fs.existsSync(outputPath);
  }
  
  async function handler(m, { sock }) {
    const query = m.text?.trim();
  
    if (!query) {
      return m.reply(
        `📌 *ᴘɪɴᴛᴇʀᴇsᴛ ᴠɪᴅᴇᴏ sᴇᴀʀᴄʜ*\n\n` +
          `> Daalein query talash\n\n` +
          `\`${m.prefix}pinvid anime\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const res = await axios.get(
        `https://firefly.maiku.my.id/api/pinterestvideo?apikey=${(global.apiKeys && global.apiKeys.firefly) || ''}&q=${encodeURIComponent(query)}`,
        {
          timeout: 60000,
        },
      );
  
      if (!res.data?.status || !res.data?.data?.length) {
        m.react("❌");
        return m.reply(`❌ Nahi mila video ke liye: ${query}`);
      }
  
      const videos = res.data.data.slice(0, 5);
  
      m.react("🕕");
  
      const tempDir = path.join(process.cwd(), "temp");
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
  
      const mediaList = [];
  
      for (let i = 0; i < videos.length; i++) {
        const video = videos[i];
  
        if (!video.video_url) continue;
  
        try {
          const videoUrl = video.video_url;
          const duration = video.duration
            ? Math.round(video.duration / 1000)
            : 0;
          const durationStr =
            duration > 0
              ? `${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, "0")}`
              : "-";
  
          let videoBuffer;
  
          if (videoUrl.includes(".m3u8")) {
            const outputPath = path.join(
              tempDir,
              `pinvid_${Date.now()}_${i}.mp4`,
            );
  
            try {
              await convertM3u8ToMp4(videoUrl, outputPath);
  
              if (fs.existsSync(outputPath)) {
                videoBuffer = fs.readFileSync(outputPath);
                fs.unlinkSync(outputPath);
              }
            } catch (ffmpegErr) {
              console.log(
                `[PinVid] FFmpeg error for video ${i + 1}:`,
                ffmpegErr.message,
              );
              continue;
            }
          } else {
            const videoRes = await axios.get(videoUrl, {
              responseType: "arraybuffer",
              timeout: 60000,
            });
            videoBuffer = Buffer.from(videoRes.data);
          }
  
          if (videoBuffer && videoBuffer.length > 1000) {
            mediaList.push({
              video: videoBuffer,
            });
          }
        } catch (vidErr) {
          console.log(
            `[PinVid] Nakaam to process video ${i + 1}:`,
            vidErr.message,
          );
        }
      }
  
      if (mediaList.length === 0) {
        m.react("❌");
        return m.reply(`❌ Download karne mein nakami hui video`);
      }
  
      m.react("📤");
  
      try {
        const opener = generateWAMessageFromContent(
          m.chat,
          {
            messageContextInfo: { messageSecret: crypto.randomBytes(32) },
            albumMessage: {
              expectedImageCount: 0,
              expectedVideoCount: mediaList.length,
            },
          },
          {
            userJid: jidNormalizedUser(sock.user.id),
            quoted: m,
            upload: sock.waUploadToServer,
          },
        );
  
        await sock.relayMessage(opener.key.remoteJid, opener.message, {
          messageId: opener.key.id,
        });
  
        for (const content of mediaList) {
          const msg = await generateWAMessage(opener.key.remoteJid, content, {
            upload: sock.waUploadToServer,
          });
  
          msg.message.messageContextInfo = {
            messageSecret: crypto.randomBytes(32),
            messageAssociation: {
              associationType: 1,
              parentMessageKey: opener.key,
            },
          };
  
          await sock.relayMessage(msg.key.remoteJid, msg.message, {
            messageId: msg.key.id,
          });
        }
  
        m.react("✅");
      } catch (albumErr) {
        console.log(
          "[PinVid] Album paigham nakaam, bheja ja raha hai individually:",
          albumErr.message,
        );
  
        const saluranId = config.saluran?.id || "120363424132521336@newsletter";
        const saluranName =
          config.saluran?.name || config.bot?.name || "Abdul MD";
  
        for (const content of mediaList) {
          await sock.sendMessage(
            m.chat,
            {
              video: content.video,
              caption: content.caption,
              contextInfo: {
                forwardingScore: 9999,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                  newsletterJid: saluranId,
                  newsletterName: saluranName,
                  serverMessageId: 127,
                },
              },
            },
            { quoted: m },
          );
        }
  
        m.react("✅");
      }
    } catch (error) {
      console.error("[PinVid] Error:", error.message);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
