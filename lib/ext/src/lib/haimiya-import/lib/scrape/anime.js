// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const { createRequire } = require("node:module");
const __require = require;
const axios = __require('axios');

// Base URL API
const baseURL = 'https://www.sankavollerei.com/anime';

// Helper function ke liye fetch data
async function fetchJson(url) {
    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        return data;
    } catch (error) {
        console.error(`Error fetching ${url}:`, error);
        return { status: 'error', message: error.message };
    }
}

/**
 * Hasil kar raha hai data Home (Ongoing & Completed Latest)
 */
async function animeHome() {
    return await fetchJson(`${baseURL}/home`);
}

/**
 * Hasil kar raha hai Schedule Anime
 */
async function animeSchedule() {
    return await fetchJson(`${baseURL}/schedule`);
}

/**
 * Hasil kar raha hai Detail Anime ki bunyad par Slug
 * @param {String} slug - example: "akamoto-day-part-2-sub-indo"
 */
async function animeDetail(slug) {
    if (!slug) return { status: 'error', message: 'Slug nahi ijazat khali' };
    return await fetchJson(`${baseURL}/anime/${slug}`);
}

/**
 * Hasil kar raha hai list Anime Tamat (Completed)
 * @param {Number} page - Page ke kitna (default 1)
 */
async function animeCompleted(page = 1) {
    return await fetchJson(`${baseURL}/complete-anime?page=${page}`);
}

/**
 * Hasil kar raha hai list Anime Ho raha Tayang (Ongoing)
 * @param {Number} page - Page ke kitna (default 1)
 */
async function animeOngoing(page = 1) {
    return await fetchJson(`${baseURL}/ongoing-anime?page=${page}`);
}

/**
 * Hasil kar raha hai List Genre
 */
async function animeGenreList() {
    return await fetchJson(`${baseURL}/genre`);
}

/**
 * Hasil kar raha hai Anime ki bunyad par Genre
 * @param {String} slug - example: "action"
 * @param {Number} page - Page ke kitna (default 1)
 */
async function animeByGenre(slug, page = 1) {
    if (!slug) return { status: 'error', message: 'Slug genre nahi ijazat khali' };
    return await fetchJson(`${baseURL}/genre/${slug}?page=${page}`);
}

/**
 * Search kar raha hai Anime
 * @param {String} keyword - Word key pencarian
 */
async function animeSearch(keyword) {
    if (!keyword) return { status: 'error', message: 'Keyword nahi ijazat khali' };
    return await fetchJson(`${baseURL}/search/${keyword}`);
}

/**
 * Hasil kar raha hai Detail Episode & Link Download
 * @param {String} slug - example: "sd-p2-episode-10-sub-indo"
 */
async function animeEpisode(slug) {
    if (!slug) return { status: 'error', message: 'Slug episode nahi ijazat khali' };
    return await fetchJson(`${baseURL}/episode/${slug}`);
}

/**
 * Hasil kar raha hai Link Download Batch
 * @param {String} slug - example: "jshk-s2-batch-sub-indo"
 */
async function animeBatch(slug) {
    if (!slug) return { status: 'error', message: 'Slug batch nahi ijazat khali' };
    return await fetchJson(`${baseURL}/batch/${slug}`);
}

const __esmExports = {
    animeHome,
    animeSchedule,
    animeDetail,
    animeCompleted,
    animeOngoing,
    animeGenreList,
    animeByGenre,
    animeSearch,
    animeEpisode,
    animeBatch
};

const __hmDefault = __esmExports;

Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
