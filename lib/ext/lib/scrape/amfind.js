// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
/*
# Name : Preset AlightMotion Finder
# Type : ESM
# Url : https://bintangapi.my.id
*/

const axios = __hmDef(require("axios"));

async function amfind(url) {
    const { data } = await axios.get(
        'https://bintangapi.my.id/api/amfind/',
        {
            params: { url },
            headers: {
                Accept: '*/*',
                'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
                Connection: 'keep-alive',
                Origin: 'https://starlabs.biz.id',
                Referer: 'https://starlabs.biz.id/',
                'Sec-Fetch-Dest': 'empty',
                'Sec-Fetch-Mode': 'cors',
                'Sec-Fetch-Site': 'cross-site',
                'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36',
            },
            timeout: 30000
        }
    )

    if (!data?.success || !data?.data) {
        throw new Error('Preset nahi mila.')
    }

    return data.data
}

const __hmDefault = amfind

Object.defineProperty(__hmExports, "amfind", { enumerable: true, get: () => amfind });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
