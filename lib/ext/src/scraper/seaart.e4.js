// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const config = __hmDef(require("../../config.e4.js"));
const { ImageUploadService } = require("node-upload-images");

const OBS_KEY = config.APIkey.obscura;

async function uploadBuf(buf) {
  const service = new ImageUploadService("pixhost.to");
  const { directLink } = await service.uploadFromBinary(buf, "img.jpg");
  return directLink;
}

async function live3d(
  imageBuffer,
  prompt = "Make this person the skin is very black, but skin tone still natural",
) {
  const imgUrl = await uploadBuf(imageBuffer);
  const r = await axios.get(
    `https://api-faa.my.id/faa/nano-banana?url=${encodeURIComponent(imgUrl)}&prompt=${encodeURIComponent(prompt)}`,
    {
      responseType: "arraybuffer",
      timeout: 120000,
    },
  );
  const image = Buffer.from(r.data);
  return { image };
}

async function fluxImage(message, ratio = "1:1") {
  const r = await axios.post(
    "https://api.yuulabs.web.id/api/ai/flux-img",
    {
      message,
      ratio,
    },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 120000,
    },
  );

  const data = r.data;
  if (!data?.status || !data?.result?.url) {
    throw new Error(data?.message || data?.error || "Failed! Create nahi ho saka Image");
  }

  return data.result;
}



Object.defineProperty(__hmExports, "live3d", { enumerable: true, get: () => live3d });
Object.defineProperty(__hmExports, "fluxImage", { enumerable: true, get: () => fluxImage });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
