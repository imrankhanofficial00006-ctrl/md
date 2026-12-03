// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const FormData = __hmDef(require("form-data"));

const termaiKey = 'AIzaBj7z2z3xBjsk'
const termaiDomain = 'https://c.termai.cc'

async function uploadTo0x0(buffer, opts) {
  if (!Buffer.isBuffer(buffer)) throw new Error("buffer zaroori hai Buffer");
  
  const filename = opts?.filename || 'image.jpg'
  const form = new FormData();
  form.append('file', buffer, { filename, contentType: opts?.contentType || "application/octet-stream" });

  const res = await axios.post(`${termaiDomain}/api/upload?key=${termaiKey}`, form, {
    headers: { ...form.getHeaders(), Accept: "application/json" },
    timeout: opts?.timeoutMs ?? 60_000,
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
    validateStatus: () => true,
  })

  if (res.status < 200 || res.status >= 300) {
    throw new Error(`Upload nakaam (HTTP ${res.status}): ${typeof res.data === "string" ? res.data : JSON.stringify(res.data)}`);
  }
  
  if (res.data?.status && res.data?.path) {
    return { url: res.data.path, directUrl: res.data.path }
  }

  throw new Error("Response koi data nahi mila valid se Termai");
}

// Map everything locally to termai wrapper, keeping exported name identical for compatibility

Object.defineProperty(__hmExports, "uploadTo0x0", { enumerable: true, get: () => uploadTo0x0 });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
