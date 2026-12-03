// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};

const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const axios = __hmDef(require("axios"));
const crypto = __hmDef(require("crypto"));
/**
 * Generate random string ke sath lamba khaas
 * @param {number} length - Lamba string jo desired
 * @param {string} [charset='alphanumeric'] - Type Character ('alphanumeric', 'numeric', 'alpha', 'hex')
 * @returns {string} Random string
 * @example
 * randomString(8); // "aB3dE7fG"
 * randomString(6, 'numeric'); // "472839"
 */
function randomString(length, charset = 'alphanumeric') {
    const charsets = {
        alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
        numeric: '0123456789',
        alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
        hex: '0123456789abcdef'
    };
    
    const chars = charsets[charset] || charsets.alphanumeric;
    let result = '';
    
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return result;
}

/**
 * Generate random integer darmiyan min aur max (inclusive)
 * @param {number} min - Score Min
 * @param {number} max - Score maximum
 * @returns {number} Random integer
 * @example
 * randomInt(1, 10); // 7
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Select karein item random se array
 * @param {Array} array - Array ke liye selected
 * @returns {*} Item random se array
 * @example
 * randomPick(['a', 'b', 'c']); // 'b'
 */
function randomPick(array) {
    if (!Array.isArray(array) || array.length === 0) return null;
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * Delay eksekusi ke liye Duration khaas
 * @param {number} ms - Duration delay mein milliseconds
 * @returns {Promise<void>} Promise jo resolve ke baad delay
 * @example
 * await delay(1000); // intezar karein 1 second
 */
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check karein kya string hai URL valid
 * @param {string} str - String ke liye checked
 * @returns {boolean} True agar URL valid
 * @example
 * isUrl('https://google.com'); // true
 * isUrl('not a url'); // false
 */
function isUrl(str) {
    try {
        new URL(str);
        return true;
    } catch {
        return false;
    }
}

/**
 * Check karein kya string hai Phone Number valid
 * @param {string} str - String ke liye checked
 * @returns {boolean} True agar Phone Number valid
 * @example
 * isPhoneNumber('6281234567890'); // true
 */
function isPhoneNumber(str) {
    return /^[0-9]{10,15}$/.test(str.replace(/[^0-9]/g, ''));
}

/**
 * Check karein kya string hai email valid
 * @param {string} str - String ke liye checked
 * @returns {boolean} True agar email valid
 */
function isEmail(str) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}

/**
 * Parse mention se text
 * @param {string} text - Text jo contains mention
 * @returns {string[]} Array Number jo mein-mention
 * @example
 * parseMention('@6281234567890 hello'); // ['6281234567890']
 */
function parseMention(text) {
    if (!text) return [];
    const matches = text.match(/@([0-9]+)/g);
    if (!matches) return [];
    return matches.map(m => m.replace('@', ''));
}

/**
 * Escape Character sirf regex
 * @param {string} str - String ke liye mein-escape
 * @returns {string} Escaped string
 */
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Deep clone object
 * @param {Object} obj - Object ke liye mein-clone
 * @returns {Object} Cloned object
 */
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Merge deep objects
 * @param {Object} target - Target object
 * @param {Object} source - Source object
 * @returns {Object} Merged object
 */
function deepMerge(target, source) {
    const result = { ...target };
    
    for (const key of Object.keys(source)) {
        if (source[key] instanceof Object && key in target) {
            result[key] = deepMerge(target[key], source[key]);
        } else {
            result[key] = source[key];
        }
    }
    
    return result;
}

/**
 * Fetch buffer se URL
 * @param {string} url - URL ke liye fetch
 * @param {Object} [options={}] - Axios options
 * @returns {Promise<Buffer>} Buffer se response
 * @example
 * const buffer = await fetchBuffer('https://example.com/image.png');
 */
async function fetchBuffer(url, options = {}) {
    try {
        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            ...options
        });
        return Buffer.from(response.data);
    } catch (error) {
        throw new Error(`Nakaam to fetch buffer: ${error.message}`);
    }
}

/**
 * Fetch JSON se URL
 * @param {string} url - URL ke liye fetch
 * @param {Object} [options={}] - Axios options
 * @returns {Promise<Object>} JSON response
 * @example
 * const data = await fetchJson('https://api.example.com/data');
 */
async function fetchJson(url, options = {}) {
    try {
        const response = await axios.get(url, {
            responseType: 'json',
            ...options
        });
        return response.data;
    } catch (error) {
        throw new Error(`Nakaam to fetch JSON: ${error.message}`);
    }
}

/**
 * Fetch text se URL
 * @param {string} url - URL ke liye fetch
 * @param {Object} [options={}] - Axios options
 * @returns {Promise<string>} Text response
 */
async function fetchText(url, options = {}) {
    try {
        const response = await axios.get(url, {
            responseType: 'text',
            ...options
        });
        return response.data;
    } catch (error) {
        throw new Error(`Nakaam to fetch text: ${error.message}`);
    }
}

/**
 * Download file se URL aur save karein ke path
 * @param {string} url - URL file ke liye download
 * @param {string} filePath - Path save karne ke liye file
 * @returns {Promise<string>} Path file jo save hota hai
 */
async function downloadFile(url, filePath) {
    try {
        const buffer = await fetchBuffer(url);
        const dir = path.dirname(filePath);
        
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        fs.writeFileSync(filePath, buffer);
        return filePath;
    } catch (error) {
        throw new Error(`Nakaam to download file: ${error.message}`);
    }
}

/**
 * Generate hash MD5 se string
 * @param {string} str - String ke liye mein-hash
 * @returns {string} MD5 hash
 */
function md5(str) {
    return crypto.createHash('md5').update(str).digest('hex');
}

/**
 * Generate hash SHA256 se string
 * @param {string} str - String ke liye mein-hash
 * @returns {string} SHA256 hash
 */
function sha256(str) {
    return crypto.createHash('sha256').update(str).digest('hex');
}

/**
 * Encode string ke Base64
 * @param {string} str - String ke liye mein-encode
 * @returns {string} Base64 encoded string
 */
function toBase64(str) {
    return Buffer.from(str).toString('base64');
}

/**
 * Decode Base64 ke string
 * @param {string} str - Base64 string ke liye mein-decode
 * @returns {string} Decoded string
 */
function fromBase64(str) {
    return Buffer.from(str, 'base64').toString('utf-8');
}

/**
 * Check karein kya path hai file
 * @param {string} filePath - Path ke liye checked
 * @returns {boolean} True agar file exists aur hai file
 */
function isFile(filePath) {
    try {
        return fs.statSync(filePath).isFile();
    } catch {
        return false;
    }
}

/**
 * Check karein kya path hai directory
 * @param {string} dirPath - Path ke liye checked
 * @returns {boolean} True agar path exists aur hai directory
 */
function isDirectory(dirPath) {
    try {
        return fs.statSync(dirPath).isDirectory();
    } catch {
        return false;
    }
}

/**
 * Ke liye directory agar abhi maujood nahi hai
 * @param {string} dirPath - Path directory
 * @returns {boolean} True agar Success
 */
function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
    return true;
}

/**
 * Read karein file JSON ke sath Safe
 * @param {string} filePath - Path file JSON
 * @param {*} [defaultValue={}] - Default value agar file maujood nahi hai
 * @returns {Object} Parsed JSON ya default value
 */
function readJsonFile(filePath, defaultValue = {}) {
    try {
        if (!fs.existsSync(filePath)) return defaultValue;
        const content = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(content);
    } catch {
        return defaultValue;
    }
}

/**
 * Likhein object file mein JSON
 * @param {string} filePath - Path file JSON
 * @param {Object} data - Data ke liye likha gaya
 * @param {boolean} [pretty=true] - Kya format ke sath indentasi
 * @returns {boolean} True agar Success
 */
function writeJsonFile(filePath, data, pretty = true) {
    try {
        const dir = path.dirname(filePath);
        ensureDir(dir);
        
        const content = pretty 
            ? JSON.stringify(data, null, 2) 
            : JSON.stringify(data);
        fs.writeFileSync(filePath, content, 'utf-8');
        return true;
    } catch {
        return false;
    }
}

/**
 * Hasil karein MIME type se buffer
 * @param {Buffer} buffer - Buffer ke liye checked
 * @returns {string} MIME type
 */
function getMimeType(buffer) {
    const signatures = {
        'ffd8ff': 'image/jpeg',
        '89504e47': 'image/png',
        '47494638': 'image/gif',
        '52494646': 'image/webp',
        '00000020': 'video/mp4',
        '00000018': 'video/mp4',
        '00000014': 'video/mp4',
        '1a45dfa3': 'video/webm',
        '4f676753': 'audio/ogg',
        'fff3': 'audio/mpeg',
        'fff2': 'audio/mpeg',
        'fffb': 'audio/mpeg',
        '494433': 'audio/mpeg',
        '25504446': 'application/pdf'
    };
    
    const hex = buffer.slice(0, 4).toString('hex');
    
    for (const [sig, mime] of Object.entries(signatures)) {
        if (hex.startsWith(sig)) {
            return mime;
        }
    }
    
    return 'application/octet-stream';
}

/**
 * Hasil karein ekstensi file se MIME type
 * @param {string} mimeType - MIME type
 * @returns {string} File extension (baghair dot)
 */
function getExtension(mimeType) {
    const extensions = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'image/webp': 'webp',
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'audio/mpeg': 'mp3',
        'audio/ogg': 'ogg',
        'audio/opus': 'opus',
        'application/pdf': 'pdf'
    };
    
    return extensions[mimeType] || 'bin';
}

/**
 * Sleep ke sath random delay
 * @param {number} minMs - Min delay
 * @param {number} maxMs - Maximum delay
 * @returns {Promise<void>}
 */
async function randomDelay(minMs, maxMs) {
    const ms = randomInt(minMs, maxMs);
    return delay(ms);
}

/**
 * Retry function ke sath exponential backoff
 * @param {Function} fn - Function ke liye mein-retry
 * @param {number} [maxRetries=3] - Max retry
 * @param {number} [baseDelay=1000] - Base delay mein ms
 * @returns {Promise<*>} Result se function
 */
async function retry(fn, maxRetries = 3, baseDelay = 1000) {
    let lastError;
    
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;
            if (i < maxRetries - 1) {
                await delay(baseDelay * Math.pow(2, i));
            }
        }
    }
    
    throw lastError;
}

/**
 * Chunk array ban gaya array of arrays ke sath size khaas
 * @param {Array} array - Array ke liye mein-chunk
 * @param {number} size - Size har chunk
 * @returns {Array<Array>} Array of chunks
 * @example
 * chunk([1,2,3,4,5], 2); // [[1,2], [3,4], [5]]
 */
function chunk(array, size) {
    const result = [];
    for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
    }
    return result;
}

/**
 * Flatten nested array
 * @param {Array} array - Nested array
 * @param {number} [depth=1] - Kedalaman flatten
 * @returns {Array} Flattened array
 */
function flatten(array, depth = 1) {
    return array.flat(depth);
}

/**
 * Remove duplicate se array
 * @param {Array} array - Array ke sath possibility duplicate
 * @returns {Array} Array baghair duplicate
 */
function unique(array) {
    return [...new Set(array)];
}

/**
 * Group array by key
 * @param {Array<Object>} array - Array of objects
 * @param {string} key - Key ke liye grouping
 * @returns {Object} Grouped object
 */
function groupBy(array, key) {
    return array.reduce((result, item) => {
        const groupKey = item[key];
        if (!result[groupKey]) {
            result[groupKey] = [];
        }
        result[groupKey].push(item);
        return result;
    }, {});
}

/**
 * Sort array of objects by key
 * @param {Array<Object>} array - Array of objects
 * @param {string} key - Key ke liye sorting
 * @param {string} [order='asc'] - Order: 'asc' ya 'desc'
 * @returns {Array<Object>} Sorted array
 */
function sortBy(array, key, order = 'asc') {
    const multiplier = order === 'desc' ? -1 : 1;
    return [...array].sort((a, b) => {
        if (a[key] < b[key]) return -1 * multiplier;
        if (a[key] > b[key]) return 1 * multiplier;
        return 0;
    });
}


Object.defineProperty(__hmExports, "randomString", { enumerable: true, get: () => randomString });
Object.defineProperty(__hmExports, "randomInt", { enumerable: true, get: () => randomInt });
Object.defineProperty(__hmExports, "randomPick", { enumerable: true, get: () => randomPick });
Object.defineProperty(__hmExports, "delay", { enumerable: true, get: () => delay });
Object.defineProperty(__hmExports, "isUrl", { enumerable: true, get: () => isUrl });
Object.defineProperty(__hmExports, "isPhoneNumber", { enumerable: true, get: () => isPhoneNumber });
Object.defineProperty(__hmExports, "isEmail", { enumerable: true, get: () => isEmail });
Object.defineProperty(__hmExports, "parseMention", { enumerable: true, get: () => parseMention });
Object.defineProperty(__hmExports, "escapeRegex", { enumerable: true, get: () => escapeRegex });
Object.defineProperty(__hmExports, "deepClone", { enumerable: true, get: () => deepClone });
Object.defineProperty(__hmExports, "deepMerge", { enumerable: true, get: () => deepMerge });
Object.defineProperty(__hmExports, "fetchBuffer", { enumerable: true, get: () => fetchBuffer });
Object.defineProperty(__hmExports, "fetchJson", { enumerable: true, get: () => fetchJson });
Object.defineProperty(__hmExports, "fetchText", { enumerable: true, get: () => fetchText });
Object.defineProperty(__hmExports, "downloadFile", { enumerable: true, get: () => downloadFile });
Object.defineProperty(__hmExports, "md5", { enumerable: true, get: () => md5 });
Object.defineProperty(__hmExports, "sha256", { enumerable: true, get: () => sha256 });
Object.defineProperty(__hmExports, "toBase64", { enumerable: true, get: () => toBase64 });
Object.defineProperty(__hmExports, "fromBase64", { enumerable: true, get: () => fromBase64 });
Object.defineProperty(__hmExports, "isFile", { enumerable: true, get: () => isFile });
Object.defineProperty(__hmExports, "isDirectory", { enumerable: true, get: () => isDirectory });
Object.defineProperty(__hmExports, "ensureDir", { enumerable: true, get: () => ensureDir });
Object.defineProperty(__hmExports, "readJsonFile", { enumerable: true, get: () => readJsonFile });
Object.defineProperty(__hmExports, "writeJsonFile", { enumerable: true, get: () => writeJsonFile });
Object.defineProperty(__hmExports, "getMimeType", { enumerable: true, get: () => getMimeType });
Object.defineProperty(__hmExports, "getExtension", { enumerable: true, get: () => getExtension });
Object.defineProperty(__hmExports, "randomDelay", { enumerable: true, get: () => randomDelay });
Object.defineProperty(__hmExports, "retry", { enumerable: true, get: () => retry });
Object.defineProperty(__hmExports, "chunk", { enumerable: true, get: () => chunk });
Object.defineProperty(__hmExports, "flatten", { enumerable: true, get: () => flatten });
Object.defineProperty(__hmExports, "unique", { enumerable: true, get: () => unique });
Object.defineProperty(__hmExports, "groupBy", { enumerable: true, get: () => groupBy });
Object.defineProperty(__hmExports, "sortBy", { enumerable: true, get: () => sortBy });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
