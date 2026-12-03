// cr: Abdul MD
// ───────── xhs ─────────
// Dipecah se plugins/download/video.js (pehle digabung ke sath feature doosra mein ek file)

import axios from 'axios'
import { wrapClassic, oneCommand, sendAlbum } from '../../lib/engine/plugins.js'
import fetch from 'node-fetch'

const _Xhs = (() => {
async function redNote(url) {
    try {
        const { data } = await axios.get(url);

        const extractMeta = (pattern) => (data.match(pattern) || [])[1]?.trim() || "";

        const noteId = extractMeta(/<meta\s+name="og:url"\s+content="(.*?)"/i).split('/').pop();
        const nickname = extractMeta(/<meta\s+name="og:title"\s+content="(.*?)"/i).split(" - ")[0];
        const title = extractMeta(/<title>(.*?)<\/title>/i);
        const description = extractMeta(/<meta\s+name="description"\s+content="(.*?)"/i);
        const keywords = extractMeta(/<meta\s+name="keywords"\s+content="(.*?)"/i);
        const duration = extractMeta(/<meta\s+name="og:videotime"\s+content="(.*?)"/i);
        const videoUrl = extractMeta(/<meta\s+name="og:video"\s+content="(.*?)"/i);
        const likes = extractMeta(/<meta\s+name="og:xhs:note_like"\s+content="(.*?)"/i);
        const comments = extractMeta(/<meta\s+name="og:xhs:note_comment"\s+content="(.*?)"/i);
        const collects = extractMeta(/<meta\s+name="og:xhs:note_collect"\s+content="(.*?)"/i);

        const images = [...data.matchAll(/<meta\s+name="og:image"\s+content="(.*?)"/gi)].map((match) => match[1]?.trim());

        return {
            metadata: {
                noteId,
                nickname,
                title,
                description,
                keywords,
                duration,
                likes,
                comments,
                collects,
            },
            media: {
                videoUrl,
                images,
            },
        };
    } catch (err) {
        console.error("Nakaam to fetch data:", err.message);
        return null;
    }
}

let handler = async (m, { text, conn, usedPrefix, command }) => {
    if (!text) return m.reply("Kahan Url Nyah!");

    // Validasi: xhs sirf ke liye RedNote / XiaoHongShu
    if (/(?:x|twitter)\.com\//i.test(text)) {
        return m.reply(`Link wo se X/Twitter, nahi hai RedNote.\nUse karein: *${usedPrefix || '.'}twitter ${text.split(/\s+/)[0]}*`);
    }
    if (!/(xiaohongshu\.com|xhslink\.com)/i.test(text)) {
        return m.reply("URL zaroori hai se xiaohongshu.com ya xhslink.com");
    }

    const result = await redNote(text.trim());
    if (!result) return m.reply("Terkadi Error Make sure karein URL valid!");

    let { media } = result;

    if (!media.videoUrl && !(media.images && media.images.length)) {
        return m.reply("Media nahi mila mein link wo.");
    }

    // Sticker sirf hiasan: nakaam fetch (catbox down/blocked) nahi ijazat menggagalkan download
    try {
        await conn.sendMessage(m.chat, {
            sticker: { url: "https://files.catbox.moe/0ksa1n.webp" }
        }, { quoted: m });
    } catch (e) {
        console.warn("[xhs] sticker dilewati:", e.message);
    }

    if (media.videoUrl) {
        await conn.sendMessage(m.chat, { video: { url: media.videoUrl } }, { quoted: m });
    } else {
        await sendAlbum(conn, m.chat, media.images.map(img => ({ type: 'image', url: img })), { quoted: m });
    }
};

handler.help = ['xhs'];
handler.tags = ['download']
handler.command = ['xhs']
handler.limit = true;

const __plugin = wrapClassic(handler)

  return __plugin
})()

_Xhs.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
export default oneCommand(_Xhs, 'xhs')
