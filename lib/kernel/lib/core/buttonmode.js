// cr: Abdul MD
// Mode Button WhatsApp. Configured mein config.js:
// global.buttonMode = true -> mode use karein button (menu, store, wagera)
// global.buttonMode = false -> mode baghair button, tamam show ke taur par Text normal
// Read kiya gaya har baar Message sent, toh change karein nilainya phir save karein config.js (reload automatic).

const NO_BUTTON = new Set(['nobutton', 'no-button', 'no_button', 'nobtn', 'off', 'false', '0', 'Text', 'text', 'plain'])

export function isNoButton() {
    const v = global.buttonMode
    if (v === false || v === 0) return true
    if (v === true || v === 1) return false
    // score purana (string) Fixed dianggap valid: 'nobutton', 'off', wagera
    return NO_BUTTON.has(String(v ?? 'true').trim().toLowerCase())
}

const MEDIA_KEYS = ['image', 'video', 'document']
const BUTTON_KEYS = ['nativeFlow', 'buttons', 'interactiveButtons', 'templateButtons']

function parseParams(raw) {
    if (raw && typeof raw === 'object') return raw
    try { return JSON.parse(raw) } catch { return {} }
}

// ek Button (berbagai format) -> Row Text
function lineOf(b) {
    if (!b || typeof b !== 'object') return ''
    if (b.name && b.buttonParamsJson) {
        const p = parseParams(b.buttonParamsJson)
        if (b.name === 'quick_reply') return `▢ ${p.id || p.display_text || ''}`
        if (b.name === 'cta_url') return `🔗 ${p.display_text}: ${p.url}`
        if (b.name === 'cta_copy') return `📋 ${p.display_text}: ${p.copy_code}`
        if (b.name === 'cta_call') return `📞 ${p.display_text}: ${p.phone_number}`
        if (b.name === 'single_select') {
            return (p.sections || []).flatMap(s => s.rows || []).map(r => `▢ ${r.id || r.title}`).join('\n')
        }
        return ''
    }
    if (b.buttonId) return `▢ ${b.buttonId}`
    if (b.quickReplyButton) return `▢ ${b.quickReplyButton.id || b.quickReplyButton.displayText || ''}`
    if (b.urlButton) return `🔗 ${b.urlButton.displayText || ''}: ${b.urlButton.url || ''}`
    if (b.id) return `▢ ${b.id}`
    if (b.url) return `🔗 ${b.text || b.displayText || ''}: ${b.url}`
    return ''
}

// Dipanggil har sock.sendMessage. Mode button: nahi change kya pun.
// Mode nobutton: fill karein Message jo le kar ja raha hai Button dibuang, list tombolnya likha gaya ke Text/caption.
export function applyButtonMode(content) {
    if (!content || typeof content !== 'object' || !isNoButton()) return content
    const present = BUTTON_KEYS.filter(k => Array.isArray(content[k]))
    if (!present.length) return content

    const lines = present.flatMap(k => content[k].map(lineOf)).filter(Boolean)
    for (const k of present) delete content[k]
    delete content.headerType

    const key = MEDIA_KEYS.some(k => content[k]) ? 'caption' : 'text'
    content[key] = [content[key], lines.join('\n'), content.footer].filter(v => typeof v === 'string' && v.trim()).join('\n\n') || ' '
    delete content.footer
    return content
}
