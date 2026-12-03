// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
/**
 * Abdul MD — WhatsApp Bot
 * 
 * Library      : @whiskeysockets/baileys
 * Type         : Scraper Module | ESM
 * Creator      : Abdul MD
 * Recode       : Abdul MD
 * 
 * Official Channels:
 * • https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
 * 
 * Copyright © Abdul MD 2026
 * All Rights Reserved.
 */

const cheerio = __hmNs(require("cheerio"));

class BrandCrowdScraper {
	constructor() {
		this.BASE_URL = 'https://www.brandcrowd.com/maker/logos/page1';
	}

	async searchLogos(query) {
		if (!query) throw new Error('Query text naam logo nahi ijazat khali.');

		const url = `${this.BASE_URL}?Text=${encodeURIComponent(query)}&TextChanged=true&SearchText&KeywordChanged=true&LogoStyle=0&FontStyles&Colors&FilterByTags`;

		const res = await fetch(url, {
			headers: {
				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
				'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8'
			},
			signal: AbortSignal.timeout(25000)
		});

		if (!res.ok) throw new Error(`BrandCrowd Response nakaam (${res.status})`);

		const html = await res.text();
		const $ = cheerio.load(html);

		const logos = $('img[src^="https://dynamic.brandcrowd.com"]')
			.map((_, el) => $(el).attr('src'))
			.get()
			.filter(Boolean);

		return logos;
	}
}

const __hmDefault = new BrandCrowdScraper();
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
