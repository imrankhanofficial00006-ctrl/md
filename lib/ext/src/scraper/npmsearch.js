// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));

/**
 * npmsearch.js
 * Scraper pencarian package NPM ke zariye NPM Registry Official (registry.npmjs.org),
 * nahi API pihak teesra — toh nahi gantung uptime server log doosra.
 */

const client = axios.create({
  baseURL: "https://registry.npmjs.org",
  timeout: 15000,
});

/**
 * Search karein package mein NPM Registry.
 * @param {string} query - Word key pencarian
 * @param {number} size - Amount Result Max (default 10, max 250 ke mutabiq limit registry)
 * @returns {Promise<{status:boolean, keyword?:string, total?:number, responseTime?:string, result?:object[], mess?:string}>}
 */
async function npmsearch(query, size = 10) {
  if (!query || !String(query).trim()) {
    return { status: false, mess: "Word key pencarian ijazat nahi hai empty." };
  }

  const started = Date.now();

  try {
    const { data } = await client.get("/-/v1/search", {
      params: { text: query, size },
    });

    if (!data?.objects?.length) {
      return { status: false, mess: "Maujood nahi hai package found." };
    }

    const result = data.objects.map((o) => ({
      package: o.package?.name,
      version: o.package?.version,
      description: o.package?.description || "",
      keywords: o.package?.keywords || [],
      publishedAt: o.package?.date,
      publisher: o.package?.publisher?.username || "-",
      score: {
        final: o.score?.final ?? 0,
        quality: o.score?.detail?.quality ?? 0,
        popularity: o.score?.detail?.popularity ?? 0,
        maintenance: o.score?.detail?.maintenance ?? 0,
      },
      links: {
        npm: o.package?.links?.npm,
        homepage: o.package?.links?.homepage,
        repository: o.package?.links?.repository,
        bugs: o.package?.links?.bugs,
      },
    }));

    return {
      status: true,
      keyword: query,
      total: data.total,
      responseTime: `${Date.now() - started}ms`,
      result,
    };
  } catch (err) {
    const remote = err?.response?.data?.error || err?.response?.data?.message;
    return {
      status: false,
      mess: remote || err.message || "Data fetch karne mein error aa gaya se NPM Registry.",
    };
  }
}

/**
 * Lein detail ek package spesifik seedha by name (nahi search).
 * @param {string} name - Name package exact
 */
async function npmPackageInfo(name) {
  if (!name || !String(name).trim()) {
    return { status: false, mess: "Name package ijazat nahi hai empty." };
  }

  try {
    const { data } = await client.get(`/${encodeURIComponent(name)}`);
    const latest = data?.["dist-tags"]?.latest;
    const version = data?.versions?.[latest] || {};

    return {
      status: true,
      package: data.name,
      version: latest,
      description: data.description || version.description || "",
      license: version.license || data.license || "-",
      author: version.author?.name || data.author?.name || "-",
      publishedAt: data.time?.[latest],
      maintainers: (data.maintainers || []).map((mm) => mm.name),
      tarball: version.dist?.tarball,
      unpackedSize: version.dist?.unpackedSize,
      links: {
        npm: `https://www.npmjs.com/package/${data.name}`,
        homepage: version.homepage,
        repository: version.repository?.url,
        bugs: version.bugs?.url,
      },
    };
  } catch (err) {
    if (err?.response?.status === 404) {
      return { status: false, mess: `Package "${name}" nahi mila.` };
    }
    return {
      status: false,
      mess: err?.response?.data?.error || err.message || "Failed! Fetch nahi ho saka detail package.",
    };
  }
}


const __hmDefault = npmsearch;
Object.defineProperty(__hmExports, "npmsearch", { enumerable: true, get: () => npmsearch });
Object.defineProperty(__hmExports, "npmPackageInfo", { enumerable: true, get: () => npmPackageInfo });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
