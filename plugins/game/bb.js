// cr: Abdul MD
// game/bb — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bb"
  ],
  "category": "game",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bb",
  "usage": ""
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/samp/bb", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/bb.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const { load } = require("cheerio");
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  const { Buffer } = require("buffer");
  const yts = __hmDef(require("yt-search"));
  
  const API_URL = 'https://api-faa.my.id/faa/ytmp3';
  
  // ==================== API YouTube (Faa) ====================
  async function downloadYouTubeAudio(url) {
      try {
          console.log(`Process ho raha hai YouTube URL: ${url}`);
          
          let normalizedUrl = url;
          if (url.includes('youtu.be')) {
              const videoId = url.split('/').pop().split('?')[0];
              normalizedUrl = `https://www.youtube.com/watch?v=${videoId}`;
          }
          
          const apiUrl = `${API_URL}?url=${encodeURIComponent(normalizedUrl)}`;
          
          const response = await axios.get(apiUrl, {
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
              },
              timeout: 30000
          });
          
          if (!response.data?.status || !response.data?.result?.mp3) {
              throw new Error(response.data?.message || 'Failed hasil kar raha hai audio se API');
          }
          
          const data = response.data.result;
          const downloadUrl = data.mp3;
          
          console.log('Download ho raha hai audio from:', downloadUrl);
          
          const audioResponse = await axios.get(downloadUrl, {
              responseType: "arraybuffer",
              headers: {
                  "User-Agent": "Mozilla/5.0",
                  "Referer": "https://api-faa.my.id"
              },
              timeout: 60000
          });
          
          const audioBuffer = Buffer.from(audioResponse.data);
          
          const title = data.title || 'Unknown Title';
          const filename = title.replace(/[^\w\s]/gi, '') + '.mp3';
          const thumbnail = data.thumbnail || '';
          const duration = data.duration || '-';
          
          return {
              success: true,
              title: title,
              thumbnail: thumbnail,
              duration: duration,
              channel: '-',
              views: '-',
              publish: '-',
              videoId: url.split('v=')[1]?.split('&')[0] || '',
              audioBuffer: audioBuffer,
              filename: filename,
              quality: '128kbps',
              size: (audioBuffer.length / 1024 / 1024).toFixed(2) + " MB",
              url: downloadUrl,
              type: 'audio'
          };
          
      } catch (error) {
          console.error('[YouTube API Error]:', error.message);
          throw new Error('Nakaam hasil kar raha hai audio YouTube: ' + error.message);
      }
  }
  
  // Function uploadTop4Top
  async function uploadTop4Top(buffer, filename) {
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
          throw new TypeError('Invalid buffer: must be a non-empty Buffer');
      }
  
      if (buffer.length > 100 * 1024 * 1024) {
          throw new RangeError('File too large: maximum size is 100MB');
      }
  
      const form = new FormData();
      form.append('file_0_', buffer, { filename: filename });
      form.append('submitr', '[ رفع الملفات ]');
  
      const { data } = await axios.post('https://top4top.io/index.php', form, {
          headers: {
              ...form.getHeaders(),
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
              'Accept-Language': 'en-US,en;q=0.9',
              'Referer': 'https://top4top.io/',
              'Origin': 'https://top4top.io',
              'Connection': 'keep-alive',
              'Upgrade-Insecure-Requests': '1'
          },
          maxBodyLength: Infinity
      });
  
      const url = load(data)('input.all_boxes').attr('value');
      if (!url || !/^https:\/\/\w+\.top4top\.io\/.+$/.test(url)) {
          throw new Error('Upload nakaam: unable to retrieve download link from Top4Top');
      }
  
      const httpUrl = url.replace(/^https:/, 'http:');
      return httpUrl;
  }
  
  // ==================== API Spotify (Cuki) ====================
  async function getSpotifyData(spotifyUrl) {
      try {
          const encodedUrl = encodeURIComponent(spotifyUrl);
          const apiUrl = `https://api.cuki.biz.id/api/downloader/aio?apikey=cuki-x&url=${encodedUrl}`;
          
          const response = await axios.get(apiUrl, {
              timeout: 30000,
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                  'Accept': 'application/json'
              }
          });
  
          const data = response.data;
          
          if (!data.success || !data.data) {
              throw new Error(data.message || 'API Spotify Failed');
          }
  
          const result = data.data;
          
          let downloadUrl = null;
          if (result.medias && result.medias.length > 0) {
              downloadUrl = result.medias[0].url;
          }
          
          if (!downloadUrl) {
              throw new Error('Nahi find kiya link download audio Spotify');
          }
  
          return {
              success: true,
              data: {
                  metadata: {
                      name: result.title,
                      artist: result.author || '-',
                      duration: result.duration || '-',
                      image: result.thumbnail,
                      download: downloadUrl
                  }
              }
          };
      } catch (err) {
          console.error("Nakaam fetch kar raha hai data Spotify:");
          console.error(err.response?.data || err.message);
          return null;
      }
  }
  
  // ==================== API TikTok Music (Cuki) ====================
  async function getTikTokData(tiktokUrl) {
      try {
          const encodedUrl = encodeURIComponent(tiktokUrl);
          const apiUrl = `https://api.cuki.biz.id/api/downloader/tiktok-music?apikey=cuki-x&url=${encodedUrl}`;
          
          const response = await axios.get(apiUrl, {
              timeout: 30000,
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                  'Accept': 'application/json'
              }
          });
  
          const data = response.data;
          
          if (!data.success || !data.results) {
              throw new Error(data.message || 'API TikTok Failed');
          }
  
          const result = data.results;
  
          return {
              status: true,
              result: {
                  title: result.title || "tiktok_audio",
                  author: result.author || '-',
                  cover: result.cover,
                  duration: result.duration || '-',
                  url: result.url
              }
          };
      } catch (err) {
          console.error("Nakaam fetch kar raha hai data TikTok:");
          console.error(err.response?.data || err.message);
          return null;
      }
  }
  
  // Function ke liye download media se WA
  async function downloadWAMedia(quoted, conn) {
      try {
          const media = await conn.downloadMediaMessage(quoted);
          if (!media) throw new Error('Nakaam download media');
          return media;
      } catch (err) {
          console.error('Error download WA media:', err);
          throw new Error('Download karne mein nakami hui audio/awaz note');
      }
  }
  
  let handler = async (m, {
      conn,
      text,
      usedPrefix,
      command,
      args,
      isCreator
  }) => {
      const waChannel = m.chat
  
      await conn.sendMessage(m.chat, {
          react: {
              text: '🔥',
              key: m.key
          }
      });
  
      const quoted = m.quoted || m;
      const mime = quoted?.msg?.mimetype || quoted?.mimetype || '';
      const isAudio = /audio/.test(mime);
      const isVoice = /voice/.test(mime);
      const isPTT = quoted?.msg?.ptt === true;
  
      if (isAudio || isVoice || isPTT) {
          try {
              global.bbProcessing = global.bbProcessing || false;
              if (global.bbProcessing) {
                  return m.reply('Feature ho raha istemal hota hai user doosra. Intezar karein Process pehle wala khatam!');
              }
              global.bbProcessing = true;
  
              await conn.sendMessage(m.chat, { react: { text: '⌛', key: m.key } });
  
              const audioBuffer = await downloadWAMedia(quoted, conn);
              
              const timestamp = Date.now();
              const filename = `wa_audio_${timestamp}.mp3`;
  
              await conn.sendMessage(m.chat, { react: { text: '📤', key: m.key } });
  
              const urlTop4Top = await uploadTop4Top(audioBuffer, filename);
  
              const caption = 
                  `Audio/Note Awaz WhatsApp\n\n` +
                  `Naam File: ${filename}\n` +
                  `Ukuran: ${(audioBuffer.length / 1024 / 1024).toFixed(2)} MB\n` +
                  `\nLink Top4top: ${urlTop4Top}`;
  
              const defaultThumb = "https://telegra.ph/file/5d9e5d6b0d8a8c5e5e5e5.jpg";
  
              await conn.sendMessage(
                  m.chat,
                  { 
                      image: { url: defaultThumb }, 
                      caption: caption 
                  },
                  { quoted: m }
              );
  
              try {
                  await conn.sendMessage(
                      waChannel, 
                      { 
                          image: { url: defaultThumb }, 
                          caption: caption 
                      }
                  );
              } catch (channelError) {
                  console.error("Error bhejein ke channel:", channelError);
              }
  
              await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
  
          } catch (err) {
              console.error('Error process ho raha hai WA audio:', err);
              await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
              m.reply('Process karne mein nakami hui audio/awaz note. Make sure karein file nahi bohot bada hai.');
          } finally {
              global.bbProcessing = false;
          }
          return;
      }
  
      if (!text) {
          return m.reply('Send karein command .bb ke sath:\n' +
                         'Link YouTube/Spotify/TikTok\n' +
                         'Title Song (search karein mein YouTube)\n' +
                         'Reply audio/voice note WA');
      }
  
      const isLink = /(https?:\/\/[^\s]+)/.test(text);
  
      if (!isLink) {
          try {
              const searchResult = await yts(text);
  
              if (!searchResult?.videos?.length) {
                  return m.reply('Nahi mila nateeja talash.');
              }
  
              const videos = searchResult.videos.slice(0, 10);
              const messageText = `Chunein Gana Nya Total Nya: (${videos.length}).`;
  
              const sections = [{
                  title: "Chunein Gana YouTube Yahan!",
                  highlight_label: `Total ${videos.length} Talash YouTube Nya`,
                  rows: videos.map((v, i) => ({
                      title: `${v.title.substring(0, 50)}`,
                      description: `Duration: ${v.timestamp} | Views: ${v.views.toLocaleString()} views`,
                      id: `${usedPrefix + command} ${v.url}`,
                  })),
              }];
  
              await conn.sendButton(m.chat, {
                  text: messageText,
                  footer: "Talash karein Gana Di YouTube",
                  buttons: [{
                      name: "single_select",
                      buttonParamsJson: JSON.stringify({
                          title: "Chunein Gana YouTube Yahan!",
                          sections,
                      }),
                  }],
              }, {
                  quoted: m
              });
  
              return;
  
          } catch (err) {
              console.error("Talash Error:", err);
              return m.reply("Nakaam kar raha hai talash.");
          }
      }
  
      try {
          global.bbProcessing = global.bbProcessing || false;
          if (global.bbProcessing) {
              return m.reply('Feature ho raha istemal hota hai user doosra. Intezar karein Process pehle wala khatam!');
          }
          global.bbProcessing = true;
  
          await conn.sendMessage(m.chat, { react: { text: '⌛', key: m.key } });
  
          let url = text.trim();
          let title, thumbnail, duration = '-', author = '-', quality = '128k', filename;
          let urlTop4Top;
          let success = false;
  
          if (/tiktok\.com/.test(url)) {
              const tiktokData = await getTikTokData(url);
              if (!tiktokData?.status || !tiktokData?.result?.url) throw new Error("ERR-TT01");
  
              const result = tiktokData.result;
              title = result.title || "tiktok_audio";
              author = result.author || '-';
              thumbnail = result.cover || "https://telegra.ph/file/5d9e5d6b0d8a8c5e5e5e5.jpg";
              duration = result.duration || '-';
  
              const buffer = await (await fetch(result.url)).arrayBuffer();
              filename = title.replace(/[^\w\s]/gi, '') + '.mp3';
              urlTop4Top = await uploadTop4Top(Buffer.from(buffer), filename);
              success = true;
  
          } else if (/spotify\.com/.test(url)) {
              const spotifyData = await getSpotifyData(url);
              if (!spotifyData?.success || !spotifyData?.data?.metadata?.download) throw new Error("ERR-SPOTIFY");
  
              const metadata = spotifyData.data.metadata;
              title = `${metadata.name} - ${metadata.artist}`;
              thumbnail = metadata.image || "https://telegra.ph/file/5d9e5d6b0d8a8c5e5e5e5.jpg";
              duration = metadata.duration || '-';
              author = metadata.artist || '-';
  
              const buffer = await (await fetch(metadata.download)).arrayBuffer();
              filename = title.replace(/[^\w\s]/gi, '') + '.mp3';
              urlTop4Top = await uploadTop4Top(Buffer.from(buffer), filename);
              success = true;
  
          } else if (/youtu\.be|youtube\.com/.test(url)) {
              await conn.sendMessage(m.chat, { react: { text: '📥', key: m.key } });
  
              try {
                  const ytData = await downloadYouTubeAudio(url);
                  
                  title = ytData.title;
                  thumbnail = ytData.thumbnail;
                  duration = ytData.duration;
                  author = ytData.channel || ytData.author;
                  quality = ytData.quality;
                  filename = ytData.filename;
  
                  await conn.sendMessage(m.chat, { react: { text: '📤', key: m.key } });
  
                  urlTop4Top = await uploadTop4Top(ytData.audioBuffer, filename);
                  success = true;
                  
              } catch (ytError) {
                  console.error('YouTube API Error:', ytError);
                  throw new Error("ERR-YT01");
              }
  
          } else {
              return m.reply('Link nahi supported. Sirf supporting YouTube, TikTok, Spotify.');
          }
  
          if (!success || !urlTop4Top) {
              throw new Error("Nakaam hasil kar raha hai link download");
          }
  
          let caption =
              `Unwan: ${title}\n` +
              `${author !== '-' ? `Channel/Artist: ${author}\n` : ''}` +
              `${duration !== '-' ? `Duration: ${duration}\n` : ''}` +
              `${quality !== '-' ? `Quality: ${quality}\n` : ''}` +
              `\nLink Top4top: ${urlTop4Top}`;
  
          await conn.sendMessage(
              m.chat,
              { 
                  image: { url: thumbnail }, 
                  caption: caption 
              },
              { quoted: m }
          );
  
          try {
              await conn.sendMessage(
                  waChannel, 
                  { 
                      image: { url: thumbnail }, 
                      caption: caption 
                  }
              );
          } catch (channelError) {
              console.error("Error bhejein ke channel:", channelError);
          }
  
          await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
  
      } catch (err) {
          console.error('Error BB:', err);
          
          let errorMessage = "Error aa gaya jab processing. Meherbani kar ke dobara try karein kuch waqt.";
          
          if (err.message.includes("ERR-TT01")) {
              errorMessage = "Failed hasil kar raha hai audio TikTok. Link shayad valid nahi hai.";
          } else if (err.message.includes("ERR-SPOTIFY")) {
              errorMessage = "Failed hasil kar raha hai data Spotify. Link shayad valid nahi hai ya API ho raha error.";
          } else if (err.message.includes("ERR-YT01")) {
              errorMessage = "Failed hasil kar raha hai audio YouTube. Link shayad valid nahi hai.";
          }
          
          m.reply(errorMessage);
      } finally {
          global.bbProcessing = false;
      }
  };
  
  handler.help = ['bb [link/query]'];
  handler.tags = ['downloader'];
  handler.command = ['bb'];
  handler.limit = true;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
