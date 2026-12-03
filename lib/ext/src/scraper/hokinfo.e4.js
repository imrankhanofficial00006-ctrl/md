// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
const cheerio = __hmNs(require("cheerio"));
async function scrapeHokCharacter(name) {
    if (!name) throw new Error("Naam Character khali");

    const url = `https://honor-of-kings.fandom.com/wiki/${encodeURIComponent(name)}`;

    const res = await fetch(url, {
        headers: {
            "User-Agent": "Mozilla/5.0"
        }
    });

    if (!res.ok) {
        throw new Error("Nakaam fetch kar raha hai Page Character");
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    const clean = (str) => str?.replace(/\s+/g, " ").trim();

    const title = clean($("#firstHeading").text());
    if (!title) {
        throw new Error("Character nahi mila");
    }

    let image =
        $(".pi-image img").attr("src") ||
        $('meta[property="og:image"]').attr("content") ||
        null;

    if (image && image.startsWith("//")) {
        image = "https:" + image;
    }

    const profile = {};
    $(".pi-item.pi-data").each((_, el) => {
        const label = clean($(el).find(".pi-data-label").text());
        const value = clean($(el).find(".pi-data-value").text());
        if (label && value) profile[label] = value;
    });

    const bio = clean($(".mw-parser-output > p").first().text());

    let skills = [];
    if (profile.Skills) {
        skills = profile.Skills
            .split(/[,•]/)
            .map(v => clean(v))
            .filter(Boolean);
    }

    const loreParts = [];
    $("h2, h3").each((_, el) => {
        const heading = clean($(el).text());
        if (/Background|Lore/i.test(heading)) {
            let next = $(el).next();
            while (next.length && !/^h[2-3]$/i.test(next[0].name)) {
                if (next[0].name === "p") {
                    const txt = clean(next.text());
                    if (txt) loreParts.push(txt);
                }
                next = next.next();
            }
        }
    });

    return {
        title,
        image,
        profile,
        bio,
        skills,
        lore: loreParts.length ? loreParts.join(" ") : null,
        url
    };
}

const __hmDefault = scrapeHokCharacter
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
