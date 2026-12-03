// cr: Abdul MD
// tools/vocalremover — ek file: metadata + code feature (gabungan se engine8/plugins/tools/vocalremover.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "vocalremover",
  "command": [
    "vocalremover",
    "vocal",
    "removevocal",
    "instrumental",
    "novocal"
  ],
  "category": "tools",
  "desc": "delete karein vokal se audio/video — hasilkan Music instrumental",
  "usage": ".vocalremover [reply audio/video] [center|soft|highcut]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/vocalremover", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/vocalremover.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { queueFFmpeg } = require("../../lib/ext/src/lib/haimiya-ffmpeg.e8.js");
  const { "config": botConfig } = require("../../lib/ext/config.e8.js");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const pluginConfig = {
    name: "vocalremover",
    alias: ["vocal", "removevocal", "karaoke", "instrumental", "novocal"],
    category: "tools",
    description: "Delete karein vokal se audio/video — hasilkan Music instrumental",
    usage: ".vocalremover [reply audio/video] [center|soft|highcut]",
    example: ".vocalremover soft",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 3,
    isEnabled: true,
  };
  
  function getTempDir() {
    const dir = path.join(process.cwd(), "temp");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return dir;
  }
  
  function cleanup(...files) {
    for (const f of files) {
      try { if (f && fs.existsSync(f)) fs.unlinkSync(f); } catch {}
    }
  }
  
  async function createLoadingEditor(sock, m) {
    const sent = await sock.sendMessage(m.chat, { text: "⏳ Start kar raha hai..." }, { quoted: m });
    const key = sent?.key;
  
    return async (text) => {
      if (!key) return; 
      try {
        await sock.sendMessage(m.chat, { text, edit: key });
      } catch (e) {
        console.warn("[VocalRemover] Nakaam edit paigham load ho raha hai:", e.message);
      }
    };
  }
  
  function detectMedia(m) {
    const check = (src, dlFn) => {
      if (!src || !dlFn) return null;
      const isAudio = src.isAudio || src.type === "audioMessage" || src.mtype === "audioMessage" || !!src.message?.audioMessage;
      const isVideo = src.isVideo || src.type === "videoMessage" || src.mtype === "videoMessage" || !!src.message?.videoMessage;
      if (isAudio) return { downloadFn: dlFn, isVideo: false };
      if (isVideo) return { downloadFn: dlFn, isVideo: true };
      return null;
    };
    return check(m, m.download) || check(m.quoted, m.quoted?.download) || null;
  }
  
  async function tryHuggingFace(audioPath, loading) {
    const token = botConfig?.APIkey?.huggingface;
    if (!token) throw new Error("APIkey.huggingface nahi diset di config.js");
  
    const { default: fetch } = await import("node-fetch");
    const MODEL = "facebook/demucs";
    const url = `https://router.huggingface.co/hf-inference/models/${MODEL}`;
  
    const fileBuffer = fs.readFileSync(audioPath);
  
    for (let attempt = 0; attempt < 6; attempt++) {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "audio/mpeg",
        },
        body: fileBuffer,
        timeout: 60000,
      });
  
      if (res.ok) {
        const contentType = res.headers.get("content-type") || "";
  
        if (contentType.includes("application/json")) {
          const data = await res.json();
  
          console.log("[VocalRemover][DEBUG] HF content-type:", contentType);
          console.log("[VocalRemover][DEBUG] HF response keys:", Array.isArray(data) ? `array[${data.length}]` : Object.keys(data || {}));
          console.log("[VocalRemover][DEBUG] HF response sample:", JSON.stringify(data).slice(0, 500));
  
          const stems = Array.isArray(data) ? data : data?.outputs || data?.audio;
          if (!stems) throw new Error("Format response HF nahi recognized (JSON baghair stem)");
  
          const list = Array.isArray(stems) ? stems : [stems];
          console.log("[VocalRemover][DEBUG] HF stem labels:", list.map((s) => s?.label || s?.name || "(baghair label)"));
  
          const target =
            list.find((s) => /no.?vocal|instrumental|accompaniment|other/i.test(s?.label || s?.name || "")) ||
            list[0];
          console.log("[VocalRemover][DEBUG] HF stem selected:", target?.label || target?.name || "(index 0, baghair label)");
  
          const b64 = target?.["audio-blob"] || target?.blob || target?.data || target;
          if (!b64 || typeof b64 !== "string") throw new Error("Koi data nahi mila audio di response HF");
          return Buffer.from(b64, "base64");
        }
  
        console.log("[VocalRemover][DEBUG] HF response binary, content-type:", contentType);
        const arrBuf = await res.arrayBuffer();
        const buf = Buffer.from(arrBuf);
        if (buf.length < 1000) throw new Error("Response audio se HF bohot chota hai");
        return buf;
      }
  
      if (res.status === 503) {
        let waitSec = 10;
        try {
          const errData = await res.json();
          waitSec = Math.min(Math.ceil(errData?.estimated_time || 10), 30);
        } catch {}
        if (loading) await loading(`🤖 Model AI ho raha loaded server par...\n> Waiting ${waitSec}s (trial ${attempt + 1}/6)`);
        await new Promise((r) => setTimeout(r, waitSec * 1000));
        continue;
      }
  
      const errText = await res.text();
      throw new Error(`HuggingFace nakaam ${res.status}: ${errText.slice(0, 150)}`);
    }
  
    throw new Error("HuggingFace timeout: model nahi kunjung Ready baad kuch trial");
  }
  
  const FILTER_MODES = {
  
    center: "pan=stereo|c0=c0-c1|c1=c1-c0",
  
    soft: "pan=stereo|c0=0.85*c0-0.65*c1|c1=0.85*c1-0.65*c0",
  
    highcut: "pan=stereo|c0=c0-c1|c1=c1-c0,equalizer=f=1000:t=q:w=2:g=-6",
  };
  
  const DEFAULT_MODE = "soft";
  
  async function tryFFmpegLocal(audioPath, outputPath, mode) {
    const filter = FILTER_MODES[mode] || FILTER_MODES[DEFAULT_MODE];
    await queueFFmpeg(`ffmpeg -y -i "${audioPath}" -af "${filter}" -ar 44100 -ac 2 -b:a 192k "${outputPath}"`);
  
    if (!fs.existsSync(outputPath)) throw new Error("FFmpeg nakaam menghasilkan file output");
    const buf = fs.readFileSync(outputPath);
    if (buf.length < 1000) throw new Error("Nateeja FFmpeg bohot chota hai / khali");
    return buf;
  }
  
  async function handler(m, { sock, args }) {
    const media = detectMedia(m);
  
    const rawArg = (Array.isArray(args) ? args[0] : args)?.toString().toLowerCase().trim();
    const mode = FILTER_MODES[rawArg] ? rawArg : DEFAULT_MODE;
  
    if (!media) {
      const hfConfigured = !!botConfig?.APIkey?.huggingface;
  
      return m.reply(
        `🎵 *ᴠᴏᴄᴀʟ ʀᴇᴍᴏᴠᴇʀ*\n\n` +
        `> Reply ya bhejein audio/video ke sath caption \`${m.prefix}vocalremover\`\n\n` +
        `*Format:* Audio (MP3, OGG) ya Video MP4\n` +
        `*Alias:* \`.vocal\` \`.karaoke\` \`.instrumental\`\n\n` +
        `*Mode FFmpeg (opsional, istemal hota hai agar AI nakaam/abhi nahi diset):*\n` +
        `> \`soft\` — default, sab se seimbang\n` +
        `> \`center\` — sab se agresif\n` +
        `> \`highcut\` — pertahankan bass/kick\n\n` +
        (hfConfigured
          ? `✅ Provider on: *Hugging Face (AI)* + fallback FFmpeg`
          : `⚠️ Hugging Face abhi nahi diset — istemal karein FFmpeg sirf (quality Limited)\n> Set \`APIkey.huggingface\` di config.js ke liye nateeja zyada akurat`)
      );
    }
  
    await m.react("🎵");
  
    const tempDir = getTempDir();
    const ts = Date.now();
    const inputExt = media.isVideo ? "mp4" : "mp3";
    const inputPath  = path.join(tempDir, `vr_input_${ts}.${inputExt}`);
    const audioPath  = path.join(tempDir, `vr_audio_${ts}.mp3`);
    const outputPath = path.join(tempDir, `vr_out_${ts}.mp3`);
  
    const loading = await createLoadingEditor(sock, m);
  
    try {
      await loading("⏳ Downloading media...");
      const buffer = await media.downloadFn();
      if (!buffer || buffer.length < 1000) return loading("❌ Failed! Download nahi ho saka media.");
      fs.writeFileSync(inputPath, buffer);
  
      if (media.isVideo) {
        await loading("🔊 Mengekstrak audio se video...");
        await queueFFmpeg(`ffmpeg -y -i "${inputPath}" -vn -ar 44100 -ac 2 -b:a 192k "${audioPath}"`);
      } else {
        await loading("🔊 Processing audio...");
        await queueFFmpeg(`ffmpeg -y -i "${inputPath}" -ar 44100 -ac 2 -b:a 192k "${audioPath}"`);
      }
  
      if (!fs.existsSync(audioPath)) return loading("❌ Process karne mein error aa gaya audio.");
  
      const sizeMB = (fs.statSync(audioPath).size / 1024 / 1024).toFixed(1);
      if (parseFloat(sizeMB) > 50) return loading(`❌ File bohot bada hai (${sizeMB}MB). Max 50MB.`);
  
      let resultBuffer = null;
      let usedMethod = "";
  
      if (botConfig?.APIkey?.huggingface) {
        await loading(`🤖 Processing ke sath AI (Hugging Face)...\n> Size: ${sizeMB}MB`);
        try {
          resultBuffer = await tryHuggingFace(audioPath, loading);
          usedMethod = "Hugging Face (Demucs AI)";
        } catch (e) {
          console.warn("[VocalRemover] HuggingFace nakaam:", e.message);
          await loading(`⚠️ AI nakaam, koshish karein Method local...\n> ${e.message.slice(0, 80)}`);
        }
      }
  
      if (!resultBuffer || resultBuffer.length < 1000) {
        await loading(`🎚️ Memisahkan vokal (mode: ${mode})...\n> Size: ${sizeMB}MB`);
        try {
          resultBuffer = await tryFFmpegLocal(audioPath, outputPath, mode);
          usedMethod = `FFmpeg (mode: ${mode})`;
        } catch (e) {
          console.warn("[VocalRemover] FFmpeg nakaam:", e.message);
          await loading(`⚠️ Nakaam: ${e.message.slice(0, 80)}`);
        }
      }
  
      if (!resultBuffer || resultBuffer.length < 1000) {
        return loading(`❌ *Process karne mein nakami hui audio*\n\n> Koshish karein file doosra ya check karein log server.`);
      }
  
      const outMB = (resultBuffer.length / 1024 / 1024).toFixed(1);
  
      await loading("📤 Send kar raha hai Result...");
      await sock.sendMedia(m.chat, resultBuffer, null, m, { type: "audio" });
      await loading(
        `✅ *ᴠᴏᴄᴀʟ ʀᴇᴍᴏᴠᴇᴅ!*\n\n` +
        `> 🎵 Size: *${outMB}MB*\n` +
        `> 🤖 Provider: *${usedMethod}*\n\n` +
        `_Hasil kam pas? Koshish karein mode doosra: \`${m.prefix}vocal center\` / \`${m.prefix}vocal soft\` / \`${m.prefix}vocal highcut\`_`
      );
  
    } catch (err) {
      console.error("[VocalRemover] Error:", err);
      await loading(`❌ Error: ${err.message}`);
    } finally {
      cleanup(inputPath, audioPath, outputPath);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
