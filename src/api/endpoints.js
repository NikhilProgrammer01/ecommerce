// One function per endpoint in api/home-page-apis.md. Each returns the response `data`.
import { request } from './client.js';

/** §1 GET /config/announcement-bar */
export const getAnnouncementBar = () => request('/config/announcement-bar');

/** §2a GET /navigation/menu */
export const getNavigationMenu = () => request('/navigation/menu');

/** §2b GET /search/suggestions?q=&limit= */
export const getSearchSuggestions = (q, limit = 6) =>
  request('/search/suggestions', { params: { q, limit } });

/** §2c GET /cart/summary (guest cart: sends X-Cart-Id when one is stored) */
export const getCartSummary = () => {
  const cartId = typeof localStorage !== 'undefined' ? localStorage.getItem('cartId') : null;
  return request('/cart/summary', { headers: cartId ? { 'X-Cart-Id': cartId } : undefined });
};

/** §3 GET /home/hero-banners */
export const getHeroBanners = () => request('/home/hero-banners');

/** §4 GET /products/featured?limit= */
export const getFeaturedProducts = (limit = 4) => request('/products/featured', { params: { limit } });

/** §5 GET /products/latest?tab=&limit=&page= */
export const getLatestProducts = ({ tab = 'new-arrival', limit = 6, page = 1 } = {}) =>
  request('/products/latest', { params: { tab, limit, page } });

/** §6 GET /home/services */
export const getServices = () => request('/home/services');
