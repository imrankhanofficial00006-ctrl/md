// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
// Helper ke liye plugin jo fetch kar raha hai link se API (nftools, netprem).
// Talash kar raha URL kahan pun posisinya mein Reply API (string / JSON bersarang),
// phir memetakan ke Android / PC / TV ki bunyad par naam field-.

const URL_RE = /https?:\/\/[^\s"'<>\\]+/gi;
const trimUrl = (u) => String(u).replace(/[)\],.;]+$/, '');

function collect(node, keyPath, out, depth = 0) {
    if (depth > 6 || node == null) return;
    if (typeof node === 'string') {
        for (const m of node.match(URL_RE) || []) out.push({ key: keyPath, url: trimUrl(m) });
    } else if (Array.isArray(node)) {
        node.forEach((v, i) => collect(v, `${keyPath}[${i}]`, out, depth + 1));
    } else if (typeof node === 'object') {
        for (const [k, v] of Object.entries(node)) collect(v, keyPath ? `${keyPath}.${k}` : k, out, depth + 1);
    }
}

function parsePossibleJson(data) {
    if (typeof data !== 'string') return data;
    const t = data.trim();
    if (t.startsWith('{') || t.startsWith('[')) {
        try { return JSON.parse(t); } catch { /* biarkan ke taur par Text */ }
    }
    return data;
}

function extractLinks(rawData) {
    const data = parsePossibleJson(rawData);
    const found = [];
    collect(data, '', found);
    if (!found.length) return null;

    const pick = (re) => found.find((f) => re.test(f.key))?.url;
    const first = found[0].url;
    return {
        andro: pick(/andro|mobile|phone|hp|ponsel/i) || first,
        pc: pick(/\bpc\b|desktop|laptop|web|browser|komputer/i) || pick(/pc|desktop|laptop|web|browser/i) || first,
        tv: pick(/tv/i) || first,
    };
}

// Lein paigham singkat se API (Example "apikey ghalat", "limit khatam") ke liye show kiya gaya ke user.
function extractApiMessage(rawData) {
    const data = parsePossibleJson(rawData);
    let msg = '';
    if (typeof data === 'string') msg = data;
    else if (data && typeof data === 'object') {
        msg = data.message || data.msg || data.error || data.status_message ||
            (typeof data.result === 'string' ? data.result : '') ||
            data.result?.message || data.data?.message || '';
        if (typeof msg !== 'string') msg = JSON.stringify(msg);
    }
    msg = String(msg || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return msg.length > 200 ? msg.slice(0, 200) + '…' : msg;
}

function logApiResponse(tag, rawData) {
    let s;
    try { s = typeof rawData === 'string' ? rawData : JSON.stringify(rawData); } catch { s = String(rawData); }
    console.warn(`[${tag}] Response API baghair link:`, String(s).slice(0, 500));
}

Object.defineProperty(__hmExports, "extractLinks", { enumerable: true, get: () => extractLinks });
Object.defineProperty(__hmExports, "extractApiMessage", { enumerable: true, get: () => extractApiMessage });
Object.defineProperty(__hmExports, "logApiResponse", { enumerable: true, get: () => logApiResponse });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
