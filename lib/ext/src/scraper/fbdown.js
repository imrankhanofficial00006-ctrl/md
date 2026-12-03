// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));

async function fbdown(url) {
  try {
    const res = await axios.get(`https://api.azbry.com/api/download/facebook?url=${encodeURIComponent(url)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36' },
      timeout: 15000
    });
    if (res.data && res.data.status && res.data.result?.medias?.length) {
      return res.data;
    }
  } catch {}
  try {
    const btch = require("btch-downloader");
    if (typeof btch.fbdown === "function") {
      const r = await btch.fbdown(url);
      const medias = [];
      if (r?.HD || r?.hd) medias.push({ quality: "hd", url: r.HD || r.hd });
      if (r?.Normal_video || r?.sd || r?.url) medias.push({ quality: "sd", url: r.Normal_video || r.sd || r.url });
      if (medias.length) return { status: true, result: { title: r?.title || "Facebook Video", medias } };
    }
  } catch {}
  return { status: false, message: "Nakaam fetch kar raha hai data se API" };
}



Object.defineProperty(__hmExports, "fbdown", { enumerable: true, get: () => fbdown });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
