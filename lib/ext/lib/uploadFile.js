// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const fs = __hmDef(require("fs"));
const axios = __hmDef(require("axios"));
const FormData = __hmDef(require("form-data"));
const path = __hmDef(require("path"));

async function uploadFile(buffer, filename = 'file') {
  return new Promise(async (resolve, reject) => {
    try {
      const tmp = path.join(process.cwd(), 'tmp')
      if (!fs.existsSync(tmp)) fs.mkdirSync(tmp)

      const filePath = path.join(tmp, `${Date.now()}-${filename}`)
      fs.writeFileSync(filePath, buffer)

      const form = new FormData()
      form.append('file', fs.createReadStream(filePath))

      const { data } = await axios.post(
        'https://telegra.ph/upload',
        form,
        { headers: form.getHeaders() }
      )

      fs.unlinkSync(filePath)

      if (!data || !data[0]?.src) return reject('Upload Failed')

      resolve('https://telegra.ph' + data[0].src)
    } catch (e) {
      reject(e)
    }
  })
}
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => uploadFile });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
