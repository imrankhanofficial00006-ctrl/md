// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const crypto = __hmDef(require("crypto"));
const { probeMedia } = require("./probe.js");

/**
 * ytmp3 - downloader MP3 baghair yt-dlp / ffmpeg.
 * Backend (berurutan): savetube -> ytmp3.ing. Har link divalidasi (nahi HTML) pehle used;
 * agar backend pehla reply kar raha hai Page HTML, automatic continue karein ke backend agla / Next.
 * Pencarian Title Maujood nahi hai yahan (ditangani ytdl2.js ke zariye ytsearch-safe).
 */

const SAVETUBE_KEY = "C5D58EF67A7584E4A29F6C35BBC4EB12";
const REQ_MS = 15000;

function decryptSavetube(base64) {
  const raw = Buffer.from(base64, "base64");
  const d = crypto.createDecipheriv("aes-128-cbc", Buffer.from(SAVETUBE_KEY, "hex"), raw.subarray(0, 16));
  return JSON.parse(Buffer.concat([d.update(raw.subarray(16)), d.final()]).toString("utf8"));
}

// "3:04" / "1:02:03" -> second
function labelToSec(str) {
  if (!str || typeof str !== "string") return undefined;
  const p = str.split(":").map((n) => parseInt(n, 10));
  if (p.some(Number.isNaN)) return undefined;
  return p.reduce((a, n) => a * 60 + n, 0) || undefined;
}

async function savetube(videoUrl, quality, signal) {
  const { data: c } = await axios.get("https://media.savetube.vip/api/random-cdn", { timeout: REQ_MS, signal });
  const cdn = c?.cdn;
  if (!cdn) throw new Error("savetube: CDN nahi Available");

  const { data } = await axios.post(`https://${cdn}/v2/info`, { url: videoUrl }, { timeout: REQ_MS, signal });
  if (!data?.status) throw new Error(data?.message || "savetube: Failed lein info video");
  const info = decryptSavetube(data.data);
  if (!info?.key) throw new Error("savetube: key nahi mila");

  const { data: dl } = await axios.post(
    `https://${cdn}/download`,
    { downloadType: "audio", quality: String(quality), key: info.key },
    { timeout: REQ_MS, signal }
  );
  const download = dl?.data?.downloadUrl;
  if (!download) throw new Error(dl?.message || "savetube: link download empty");

  return {
    source: "savetube",
    title: info.title,
    thumbnail: info.thumbnail,
    duration: labelToSec(info.durationLabel),
    download,
  };
}

async function ytmp3ing(videoUrl, signal) {
  const res = await axios.get("https://ytmp3.ing/", { timeout: REQ_MS, signal });
  const cookie = res.headers["set-cookie"]?.join("; ") || "";
  const csrf = String(res.data).match(/value="([^"]+)"/)?.[1];
  if (!csrf) throw new Error("ytmp3.ing: CSRF token nahi mila");

  const boundary = "----WebKitFormBoundaryAzbry";
  const body = `${boundary}\r\nContent-Disposition: form-data; name="url"\r\n\r\n${videoUrl}\r\n${boundary}--\r\n`;

  const response = await axios.post("https://ytmp3.ing/audio", body, {
    timeout: REQ_MS,
    signal,
    headers: {
      "content-type": `multipart/form-data; boundary=${boundary}`,
      "x-csrftoken": csrf,
      cookie,
    },
  });

  const enc = response.data?.url;
  if (!enc) throw new Error("ytmp3.ing: link khali");
  return {
    source: "ytmp3.ing",
    title: response.data?.filename || undefined,
    download: Buffer.from(enc, "base64").toString("utf-8"),
    headers: { cookie },
  };
}

/**
 * @param {string} videoId
 * @param {{quality?: string|number, signal?: AbortSignal}} opts
 * @returns Result Shape ytdl2 (status true, download, headers, source, ...) ya throw Error
 */
async function getMp3(videoId, opts = {}) {
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const quality = opts.quality || "128";
  const backends = [
    ["savetube", () => savetube(videoUrl, quality, opts.signal)],
    ["ytmp3.ing", () => ytmp3ing(videoUrl, opts.signal)],
  ];

  const errors = [];
  for (const [name, run] of backends) {
    if (opts.signal?.aborted) break;
    try {
      const r = await run();
      const probe = await probeMedia(r.download, "audio", { headers: r.headers, timeout: 10000 });
      if (!probe.ok) throw new Error(`link nahi hai file media (${probe.reason})`);
      return {
        status: true,
        source: r.source,
        title: r.title,
        videoId,
        url: videoUrl,
        thumbnail: r.thumbnail,
        duration: r.duration,
        format: "mp3",
        quality: `${quality} kbps`,
        file: undefined,
        download: r.download,
        headers: r.headers,
      };
    } catch (e) {
      const msg = e?.response?.status ? `HTTP ${e.response.status}` : e?.message || String(e);
      errors.push(`${name}: ${msg}`);
      console.error(`[ytmp3] ${name} gagal: ${msg}`);
    }
  }
  throw new Error(`Sab backend nakaam. ${errors.join(" | ")}`);
}

const __hmDefault = getMp3;

Object.defineProperty(__hmExports, "getMp3", { enumerable: true, get: () => getMp3 });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
