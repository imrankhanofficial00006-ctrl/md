// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const gsmarena = __hmDef(require("gsmarena-api"));

async function search(query) {
  return gsmarena.search.search(query);
}

async function detail(deviceId) {
  return gsmarena.catalog.getDevice(deviceId);
}

async function brands() {
  return gsmarena.catalog.getBrands();
}

async function brandDevices(brandId) {
  return gsmarena.catalog.getBrand(brandId);
}



Object.defineProperty(__hmExports, "search", { enumerable: true, get: () => search });
Object.defineProperty(__hmExports, "detail", { enumerable: true, get: () => detail });
Object.defineProperty(__hmExports, "brands", { enumerable: true, get: () => brands });
Object.defineProperty(__hmExports, "brandDevices", { enumerable: true, get: () => brandDevices });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
