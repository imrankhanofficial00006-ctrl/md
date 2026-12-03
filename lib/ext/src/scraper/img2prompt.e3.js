// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const fs = __hmDef(require("fs"));
async function imgtoprompt(media){
  try{
    const base64 = fs.readFileSync(media).toString('base64')

    const r = await axios.post(
      'https://imageprompt.org/api/ai/prompts/image',
      {
        base64Url: `data:image/webp;base64,${base64}`,
        imageModelId: 0,
        language: 'en'
      },
      {
        headers:{
          'User-Agent':'Mozilla/5.0 (Linux; Android 10)',
          'Content-Type':'application/json',
          origin:'https://imageprompt.org',
          referer:'https://imageprompt.org/image-to-prompt'
        }
      }
    )

    return {
      prompt: r.data.prompt,
      generatedAt: r.data.generatedAt
    }

  }catch(e){
    return { status:'eror', msg: e.message }
  }
}

const __hmDefault = imgtoprompt
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
