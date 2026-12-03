// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const FormData = __hmDef(require("form-data"));
const { fileTypeFromBuffer } = require("file-type");

/**
 * Helper banane ke liye FormData taur par dinamis
 */
function createFormData(buffer, fieldName, ext, mime) {
    const form = new FormData();
    form.append(fieldName, buffer, {
        filename: `file.${ext}`,
        contentType: mime
    });
    return form;
}

/**
 * Upload image/file ke sath fallback uploader.
 *
 * Priority:
 * 1. Uguu
 * 2. 0x0.st
 * 3. Tmpfiles
 *
 * @param {Buffer} buffer
 * @returns {Promise<string>}
 */
async function uploadImage(buffer) {
    if (!Buffer.isBuffer(buffer)) {
        throw new TypeError('Buffer required');
    }

    const type = await fileTypeFromBuffer(buffer);

    if (!type) {
        throw new Error('Mime type file nahi sakta hai known');
    }

    const ext = type.ext || 'bin';
    const mime = type.mime || 'application/octet-stream';
    const timeout = 30000;

    // List uploader berurutan ki bunyad par prioritas
    const uploaders = [
        {
            name: 'Uguu',
            run: async () => {
                const form = createFormData(buffer, 'files[]', ext, mime);
                const res = await fetch('https://uguu.se/upload', {
                    method: 'POST',
                    body: form,
                    headers: form.getHeaders(),
                    timeout
                });

                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                
                const data = await res.json();
                const url = data?.files?.[0]?.url || data?.url;

                if (url && /^https?:\/\//i.test(url)) return url;
                throw new Error('URL nahi mila');
            }
        },
        {
            name: '0x0.st',
            run: async () => {
                const form = createFormData(buffer, 'file', ext, mime);
                const res = await fetch('https://0x0.st', {
                    method: 'POST',
                    body: form,
                    headers: form.getHeaders(),
                    timeout
                });

                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                
                const url = (await res.text()).trim();
                
                if (url && /^https?:\/\//i.test(url)) return url;
                throw new Error('URL ghalat hai');
            }
        },
        {
            name: 'Tmpfiles',
            run: async () => {
                const form = createFormData(buffer, 'file', ext, mime);
                const res = await fetch('https://tmpfiles.org/api/v1/upload', {
                    method: 'POST',
                    body: form,
                    headers: form.getHeaders(),
                    timeout
                });

                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                
                const data = await res.json();
                const rawUrl = data?.data?.url;

                if (rawUrl) {
                    return rawUrl.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
                }
                
                throw new Error('URL nahi mila');
            }
        }
    ];

    // Eksekusi fallback taur par automatic use kar raha hai loop
    for (const uploader of uploaders) {
        try {
            return await uploader.run();
        } catch (e) {
            console.log(`[UPLOAD] ${uploader.name} gagal:`, e.message);
        }
    }

    // Agar loop khatam baghair maujood hai return, berarti tamam uploader nakaam
    throw new Error('Sab uploader nakaam');
}
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => uploadImage });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
