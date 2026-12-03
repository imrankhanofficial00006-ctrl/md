// cr: Abdul MD


const { jidDecode } = require("../../../baileys-compat.js");

const lidCache = new Map();

/**
 * Cache LID to JID mapping
 * Panggil ye waqt processing group metadata save karne ke liye mapping
 * 
 * HANDLES TWO DIFFERENT STRUCTURES:
 * 1. groupMetadata.participants: { id: PN, lid: LID, admin }
 * 2. GroupHandler events: { id: LID, phoneNumber: PN, admin }
 * 
 * @param {Object[]} participants - Array participant
 */
function cacheParticipantLids(participants = []) {
    for (const p of participants) {
        let pLid = '';
        let pJid = '';
        
        if (p.lid && p.lid.endsWith('@lid')) {
            pLid = p.lid;
            pJid = p.id || p.jid || '';
        } else if (p.phoneNumber) {
            pLid = p.id || '';
            pJid = p.phoneNumber;
        } else if (p.id && p.id.endsWith('@lid')) {
            pLid = p.id;
            pJid = p.jid || '';
        } else {
            pLid = p.lid || '';
            pJid = p.id || p.jid || '';
        }
        
        if (pLid && pJid && pLid.endsWith('@lid') && !pJid.endsWith('@lid') && !isLidConverted(pJid)) {
            lidCache.set(pLid, pJid);
            const lidNumber = pLid.replace('@lid', '');
            lidCache.set(lidNumber + '@s.whatsapp.net', pJid);
        }
    }
}

/**
 * Get cached JID for a LID
 * @param {string} lid - LID ya LID-converted JID
 * @returns {string|null} Cached JID ya null agar maujood nahi hai
 */
function getCachedJid(lid) {
    return lidCache.get(lid) || null;
}

/**
 * Check karein kya JID hai format LID
 * @param {string} jid - JID ke liye checked
 * @returns {boolean} True agar LID
 */
function isLid(jid) {
    if (!jid) return false;
    return jid.endsWith('@lid');
}

/**
 * Check karein kya JID hai Result Convert LID galat wala
 * (JID ke sath suffix @s.whatsapp.net lekin nomornya hai LID number, nahi phone number)
 * LID number aam taur par: bohot lamba, nahi started ke sath code Country normal
 * @param {string} jid - JID ke liye checked
 * @returns {boolean} True agar possibility LID jo ho chuka dikonversi
 */
function isLidConverted(jid) {
    if (!jid) return false;
    if (!jid.endsWith('@s.whatsapp.net')) return false;
    
    const number = jid.replace('@s.whatsapp.net', '');
    
    if (number.length > 14) return true;
    const validCountryCodes = ['1', '7', '20', '27', '30', '31', '32', '33', '34', '36', '39', 
        '40', '41', '43', '44', '45', '46', '47', '48', '49', '51', '52', '53', '54', '55', 
        '56', '57', '58', '60', '61', '62', '63', '64', '65', '66', '81', '82', '84', '86', 
        '90', '91', '92', '93', '94', '95', '98', '212', '213', '216', '218', '220', '221',
        '234', '249', '254', '255', '256', '260', '263', '351', '352', '353', '354', '355',
        '356', '357', '358', '359', '370', '371', '372', '373', '374', '375', '376', '377',
        '378', '380', '381', '382', '383', '385', '386', '387', '389', '420', '421', '423',
        '852', '853', '855', '856', '880', '886', '960', '961', '962', '963', '964', '965',
        '966', '967', '968', '970', '971', '972', '973', '974', '975', '976', '977', '992',
        '993', '994', '995', '996', '998'];
    for (const code of validCountryCodes) {
        if (number.startsWith(code) && number.length >= code.length + 6 && number.length <= code.length + 12) {
            return false;
        }
    }
    
    return true;
}

/**
 * Convert LID ke format JID standard
 * NOTE: LID rakhta hai ID unique jo different se Phone Number.
 * Function ye sirf change kar raha hai suffix, hasil karne ke liye Number asli
 * use karein resolveLidFromParticipants ke sath group metadata.
 * @param {string} jid - JID jo shayad LID
 * @returns {string} JID mein format @s.whatsapp.net
 */
function lidToJid(jid) {
    if (!jid) return jid;
    if (jid.endsWith('@lid')) {
        return jid.replace('@lid', '@s.whatsapp.net');
    }
    return jid;
}

/**
 * Extract Number se JID kuch bhi (Included LID)
 * @param {string} jid - JID
 * @returns {string} Phone Number
 */
function extractNumber(jid) {
    if (!jid) return '';
    return jid.replace(/@.+/g, '');
}

/**
 * Resolve LID ya LID-converted JID ke JID asli use kar raha hai group metadata
 * Participant structure se vx (groups.js):
 * - id: phone_number ya jid (tergantung addressingMode)
 * - lid: LID format
 * - admin: type admin
 * @param {string} jid - JID jo shayad LID ya LID-converted
 * @param {Object[]} participants - Array participant se group metadata
 * @returns {string} JID jo ho chuka resolve Number par asli
 */
function resolveLidFromParticipants(jid, participants = []) {
    if (!jid) return jid;
    if (!participants || participants.length === 0) return jid;
    
    const lidNumber = jid.replace(/@.*$/, '');
    const lidFormat = lidNumber + '@lid';
    
    for (const p of participants) {
        let pLid = '';
        let pJid = '';
        
        if (p.lid && p.lid.endsWith('@lid')) {
            pLid = p.lid;
            pJid = p.id || p.jid || '';
        } else if (p.phoneNumber) {
            pLid = p.id || '';
            pJid = p.phoneNumber;
        } else if (p.id && p.id.endsWith('@lid')) {
            pLid = p.id;
            pJid = p.jid || '';
        } else {
            pLid = p.lid || '';
            pJid = p.id || p.jid || '';
        }
        
        const pLidNumber = pLid.replace('@lid', '');
        
        if (pLid === lidFormat || pLid === jid || pLidNumber === lidNumber) {
            if (pJid && !pJid.endsWith('@lid') && !isLidConverted(pJid)) {
                return pJid;
            }
        }
    }
    
    return isLid(jid) ? lidToJid(jid) : jid;
}

/**
 * Resolve JID jo shayad LID-converted ke JID asli
 * Function ye menangani case kahan JID ke paas pehle se hai @s.whatsapp.net lekin nomornya hai LID number
 * @param {string} jid - JID ke liye diresolve
 * @param {Object[]} participants - Array participant se group metadata
 * @returns {string} JID ke sath Phone Number asli
 */
function resolveAnyLidToJid(jid, participants = []) {
    if (!jid) return jid;
    
    // Check cache first (important ke liye goodbye kahan participant ho chuka bahir niklein)
    const cached = getCachedJid(jid);
    if (cached) {
        return cached;
    }
    
    // Also check LID format in cache
    if (jid.endsWith('@s.whatsapp.net')) {
        const lidFormat = jid.replace('@s.whatsapp.net', '@lid');
        const cachedFromLid = getCachedJid(lidFormat);
        if (cachedFromLid) {
            return cachedFromLid;
        }
    }
    
    if (!participants || participants.length === 0) return jid;
    
    cacheParticipantLids(participants);

    if (isLid(jid)) {
        const resolved = resolveLidFromParticipants(jid, participants);
        if (resolved !== jid && !isLidConverted(resolved)) {
            lidCache.set(jid, resolved);
        }
        return resolved;
    }
    
    if (isLidConverted(jid)) {
        const lidNumber = jid.replace('@s.whatsapp.net', '');
        const lidFormat = lidNumber + '@lid';
        for (const p of participants) {
            let pLid = '';
            let pJid = '';
            
            if (p.lid && p.lid.endsWith('@lid')) {
                pLid = p.lid;
                pJid = p.id || p.jid || '';
            } else if (p.phoneNumber) {
                pLid = p.id || '';
                pJid = p.phoneNumber;
            } else if (p.id && p.id.endsWith('@lid')) {
                pLid = p.id;
                pJid = p.jid || '';
            } else {
                pLid = p.lid || '';
                pJid = p.id || p.jid || '';
            }
            
            if (pLid === lidFormat || pLid === jid) {
                if (pJid && !pJid.endsWith('@lid') && !isLidConverted(pJid)) {
                    lidCache.set(jid, pJid);
                    lidCache.set(lidFormat, pJid);
                    return pJid;
                }
            }
            
            const pLidNumber = pLid.replace('@lid', '');
            if (pLidNumber === lidNumber) {
                if (pJid && !pJid.endsWith('@lid') && !isLidConverted(pJid)) {
                    lidCache.set(jid, pJid);
                    lidCache.set(pLid, pJid);
                    return pJid;
                }
            }
        }
    }
    
    return jid;
}

/**
 * Convert array of JIDs, replacing any LIDs or LID-converted JIDs
 * @param {string[]} jids - Array of JIDs
 * @param {Object[]} participants - Optional group participants
 * @returns {string[]} Array of converted JIDs
 */
function convertLidArray(jids, participants = []) {
    if (!Array.isArray(jids)) return [];
    
    return jids.map(jid => resolveAnyLidToJid(jid, participants));
}

/**
 * Decode JID aur return karein mein format standard
 * @param {string} jid - JID ke liye didecode
 * @returns {string|null} JID jo ho chuka didecode ya null
 */
function decodeAndNormalize(jid) {
    if (!jid) return null;
    if (isLid(jid)) {
        jid = lidToJid(jid);
    }
    if (/:\d+@/gi.test(jid)) {
        const decoded = jidDecode(jid) || {};
        if (decoded.user && decoded.server) {
            return decoded.user + '@' + decoded.server;
        }
    }
    return jid;
}

/**
 * Convert participant JID se message
 * @param {Object} msg - Message object
 * @param {Object} sock - Socket connection
 * @returns {Promise<string>} Resolved participant JID
 */
async function resolveParticipant(msg, sock) {
    const participant = msg.key?.participant;
    if (!participant) return null;
    if (!isLid(participant)) return participant;
    if (msg.participantPn) {
        return msg.participantPn;
    }
    if (msg.key?.remoteJid?.endsWith('@g.us') && sock) {
        try {
            const metadata = await sock.groupMetadata(msg.key.remoteJid);
            return resolveLidFromParticipants(participant, metadata.participants);
        } catch {
            // Fallback
        }
    }
    return lidToJid(participant);
}

/**
 * Helper hasil karne ke liye JID asli se participant (ke sath group metadata)
 * Ki bunyad par structure participant se Baileys:
 * - id: sakta LID ya JID asli
 * - jid: JID asli (Phone Number)
 * - lid: LID ke liye participant
 * @param {Object} participant - Participant object se groupMetadata.participants
 * @returns {string} JID jo use ho sakta hai ke liye mention
 */
function getParticipantJid(participant) {
    if (!participant) return '';
    
    // Prefer p.jid (real phone number) - this is the most reliable
    if (participant.jid && !participant.jid.endsWith('@lid') && !isLidConverted(participant.jid)) {
        return participant.jid;
    }
    
    // Fallback to p.id if it's a real JID (nahi hai LID aur nahi hai LID-converted)
    if (participant.id && !participant.id.endsWith('@lid') && !isLidConverted(participant.id)) {
        return participant.id;
    }
    
    // Fallback: Convert LID ke format JID (ye shayad abhi bhi ghalat)
    return lidToJid(participant.id || participant.lid || '');
}

/**
 * Convert tamam participant IDs ke format jo sakta mein-mention
 * @param {Object[]} participants - Array participant se groupMetadata
 * @returns {string[]} Array of JIDs
 */
function getParticipantJids(participants = []) {
    return participants.map(p => getParticipantJid(p));
}

function findParticipantByNumber(participants, targetJid) {
    if (!participants || !targetJid) return null;
    
    const targetNumber = targetJid.replace(/@.*$/, '');
    
    for (const p of participants) {
        const pId = (p.id || '').replace(/@.*$/, '');
        const pJid = (p.jid || '').replace(/@.*$/, '');
        const pLid = (p.lid || '').replace(/@.*$/, '');
        
        if (pId === targetNumber || pJid === targetNumber || pLid === targetNumber) {
            return p;
        }
    }
    
    return null;
}

function normalizeToPhoneNumber(jid, participants = []) {
    if (!jid) return '';
    
    const cached = getCachedJid(jid);
    if (cached && !isLidConverted(cached)) {
        return cached.replace(/@.+/g, '').replace(/[^0-9]/g, '');
    }
    
    if (isLid(jid) || isLidConverted(jid)) {
        const resolved = resolveAnyLidToJid(jid, participants);
        if (resolved && !isLidConverted(resolved)) {
            return resolved.replace(/@.+/g, '').replace(/[^0-9]/g, '');
        }
    }
    
    return jid.replace(/@.+/g, '').replace(/[^0-9]/g, '');
}

module.exports = {
    isLid,
    isLidConverted,
    lidToJid,
    extractNumber,
    resolveLidFromParticipants,
    resolveAnyLidToJid,
    convertLidArray,
    decodeAndNormalize,
    resolveParticipant,
    getParticipantJid,
    getParticipantJids,
    findParticipantByNumber,
    cacheParticipantLids,
    getCachedJid,
    normalizeToPhoneNumber
};
