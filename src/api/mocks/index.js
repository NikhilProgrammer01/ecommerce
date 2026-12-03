// Mock backend for api/home-page-apis.md. Used when VITE_API_BASE_URL is not set.
//
// Testing failures: add ?mockFail=<section> to the page URL (e.g. ?mockFail=featured).
// The first call to that section's endpoint fails; Retry then succeeds.
import { ApiError } from '../client.js';
import * as data from './data.js';

const DELAY_MS = 250;

const failKeys = {
  topbar: '/config/announcement-bar',
  nav: '/navigation/menu',
  search: '/search/suggestions',
  cart: '/cart/summary',
  hero: '/home/hero-banners',
  featured: '/products/featured',
  latest: '/products/latest',
  services: '/home/services',
};

const failedOnce = new Set();

function shouldFail(path) {
  if (typeof window === 'undefined') return false;
  const wanted = new URLSearchParams(window.location.search).get('mockFail');
  if (!wanted || failKeys[wanted] !== path || failedOnce.has(path)) return false;
  failedOnce.add(path);
  return true;
}

const toInt = (value, fallback) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

function paginate(items, page, limit) {
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    meta: { page, limit, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / limit)) },
  };
}

const routes = {
  'GET /config/announcement-bar': () => data.announcementBar,
  'GET /navigation/menu': () => data.navigationMenu,
  'GET /search/suggestions': ({ q = '', limit }) => {
    const query = String(q).trim().toLowerCase();
    if (!query) throw new ApiError('q is required', { status: 400, errorCode: 'VALIDATION_ERROR' });
    return {
      query: q,
      suggestions: data.searchIndex
        .filter(s => s.name.toLowerCase().includes(query))
        .slice(0, toInt(limit, 6)),
    };
  },
  'GET /cart/summary': () => data.cartSummary,
  'GET /home/hero-banners': () => data.heroBanners,
  'GET /products/featured': ({ limit }) => paginate(data.featuredProducts, 1, toInt(limit, 4)),
  'GET /products/latest': ({ tab = 'new-arrival', limit, page }) => {
    const items = data.latestProducts[tab];
    if (!items) throw new ApiError(`Unknown tab "${tab}"`, { status: 400, errorCode: 'VALIDATION_ERROR' });
    return {
      activeTab: tab,
      tabs: data.latestTabs,
      ...paginate(items, toInt(page, 1), toInt(limit, 6)),
    };
  },
  'GET /home/services': () => data.services,
};

/** Answer a request like the real API would, after a short delay. Returns the envelope's `data`. */
export async function mockRequest(path, { method = 'GET', params = {} } = {}) {
  await new Promise(resolve => setTimeout(resolve, DELAY_MS));
  if (shouldFail(path)) {
    throw new ApiError('Mock failure (mockFail in the URL).', { status: 500, errorCode: 'MOCK_FAILURE' });
  }
  const handler = routes[`${method} ${path}`];
  if (!handler) throw new ApiError(`No mock for ${method} ${path}`, { status: 404, errorCode: 'NOT_FOUND' });
  return structuredClone(handler(params));
}
