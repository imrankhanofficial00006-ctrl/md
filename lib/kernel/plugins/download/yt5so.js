// cr: Abdul MD
// ───────── yt5so ─────────
// Dipecah se plugins/download/youtube.js (pehle digabung ke sath feature doosra mein ek file)

import axios from 'axios'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'
import * as cheerio from 'cheerio'

const _yt5so = (() => {
async function yt5sIo(url) {
    try {
        const form = new URLSearchParams();
        form.append("q", url);
        form.append("vt", "home");

        const response = await axios.post('https://yt5s.io/api/ajaxSearch', form, {
            headers: {
                "Accept": "application/json",
                "X-Requested-With": "XMLHttpRequest",
                "Content-Type": "application/x-www-form-urlencoded",
            },
        });

        if (response.data.status === "ok") {
            const $ = cheerio.load(response.data.data);

            if (/^(https?:\/\/)?(www\.)?(facebook\.com|fb\.watch)\/.+/i.test(url)) {
                const videoQualities = [];
                $('table tbody tr').each((index, element) => {
                    const quality = $(element).find('.video-quality').text().trim();
                    const downloadLink = $(element).find('a.download-link-fb').attr("href");
                    if (quality && downloadLink) {
                        videoQualities.push({ quality, downloadLink });
                    }
                });

                // Prioritize HD quality, fallback to SD
                const hdVideo = videoQualities.find(v => v.quality.toLowerCase().includes('hd'));
                const sdVideo = videoQualities.find(v => v.quality.toLowerCase().includes('sd'));
                const videoUrl = hdVideo ? hdVideo.downloadLink : sdVideo ? sdVideo.downloadLink : null;

                if (!videoUrl) throw new Error("Nahi maujood hai link download jo Available.");
                return { videoUrl };
            } else if (/^(https?:\/\/)?(www\.)?instagram\.com\/(p|reel)\/.+/i.test(url)) {
                const videoUrl = $('a[title="Download Video"]').attr("href");
                if (!videoUrl) throw new Error("Nahi maujood hai link download jo Available.");
                return { videoUrl };
            } else {
                throw new Error("URL ghalat hai. Meherbani kar ke daalein URL Facebook ya Instagram.");
            }
        } else {
            throw new Error("Nakaam fetch kar raha hai video: " + response.data.message);
        }
    } catch (error) {
        throw error;
    }
}

const handler = async (m, { conn, text }) => {
    try {
        if (!text) throw "Meherbani kar ke URL dein Facebook Ya Instagram.";

        const result = await yt5sIo(text);

        if (result.videoUrl) {
            await conn.sendMessage(m.chat, { video: { url: result.videoUrl }, mimetype: 'video/mp4' }, { quoted: m });
        } else {
            throw "Failed Download ";
        }
    } catch (error) {
        await conn.sendMessage(m.chat, { text: `Error: ${error.message || error}` }, { quoted: m });
    }
};

handler.help = ['yt5so <Url Ig/Facebook>']
handler.command = ['yt5so']
handler.tags = ['download']
handler.limit = true;

const __plugin = wrapClassic(handler)

  return __plugin
})()

_yt5so.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
export default oneCommand(_yt5so, 'yt5so')
