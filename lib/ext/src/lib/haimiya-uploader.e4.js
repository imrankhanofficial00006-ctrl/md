// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const FormData = __hmDef(require("form-data"));

const termaiKey = 'AIzaBj7z2z3xBjsk'
const termaiDomain = 'https://c.termai.cc'

async function uploadToTermai(buffer, filename = 'image.jpg') {
  const form = new FormData()
  form.append('file', buffer, { filename })

  const response = await axios.post(`${termaiDomain}/api/upload?key=${termaiKey}`, form, {
    headers: { ...form.getHeaders(), 'User-Agent': 'Mozilla/5.0' },
    timeout: 60000
  })

  if (response.data?.status && response.data?.path) {
    return response.data.path
  }

  throw new Error('Termai upload nakaam')
}

const uploadImage = uploadToTermai
const uploadToTelegraph = uploadToTermai
const uploadTo0x0 = uploadToTermai
const uploadToCatbox = uploadToTermai
const uploadToTmpfiles = uploadToTermai
const uploadToUguu = uploadToTermai

const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const { ImageUploadService } = require("node-upload-images");
const config = __hmDef(require("../../config.e4.js"));

const { updateAssetAndSave } = require("./haimiya-asset-manager.e4.js");

async function updateAssetUrl(assetKey, buffer, filename = 'image.jpg') {
  let localPath = config.assets?.[assetKey];

  if (!localPath || localPath.startsWith('http')) {
    let folder = 'image';
    if (filename.endsWith('.mp4')) folder = 'video';
    else if (filename.endsWith('.mp3')) folder = 'audio';

    localPath = `./assets/${folder}/${filename}`;

    if (!config.assets) config.assets = {};
    config.assets[assetKey] = localPath;

    const configPath = path.join(process.cwd(), 'config.js');
    let configContent = fs.readFileSync(configPath, 'utf8');

    const regex = new RegExp(`("${assetKey}"\\s*:\\s*)"([^"]+)"`);
    if (regex.test(configContent)) {
      configContent = configContent.replace(regex, `$1"${localPath}"`);
    } else {
      const assetsBlockRegex = /(assets\s*:\s*\{)([^}]*)(\})/;
      if (assetsBlockRegex.test(configContent)) {
        configContent = configContent.replace(assetsBlockRegex, (match, p1, p2, p3) => {
          let inner = p2.trim();
          if (inner.endsWith(',')) inner = inner.slice(0, -1);
          if (inner.length > 0) return `${p1}\n    ${inner},\n    "${assetKey}": "${localPath}"\n  ${p3}`;
          return `${p1}\n    "${assetKey}": "${localPath}"\n  ${p3}`;
        });
      }
    }
    fs.writeFileSync(configPath, configContent, 'utf8');
  }

  const fullPath = path.resolve(process.cwd(), localPath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  updateAssetAndSave(assetKey, buffer, localPath);

  return localPath;
}
Object.defineProperty(__hmExports, "uploadImage", { enumerable: true, get: () => uploadImage });
Object.defineProperty(__hmExports, "uploadToTelegraph", { enumerable: true, get: () => uploadToTelegraph });
Object.defineProperty(__hmExports, "uploadTo0x0", { enumerable: true, get: () => uploadTo0x0 });
Object.defineProperty(__hmExports, "uploadToCatbox", { enumerable: true, get: () => uploadToCatbox });
Object.defineProperty(__hmExports, "uploadToTmpfiles", { enumerable: true, get: () => uploadToTmpfiles });
Object.defineProperty(__hmExports, "uploadToUguu", { enumerable: true, get: () => uploadToUguu });
Object.defineProperty(__hmExports, "updateAssetUrl", { enumerable: true, get: () => updateAssetUrl });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
