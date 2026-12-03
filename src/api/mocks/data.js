// Mock responses for api/home-page-apis.md §1–6. Same shapes as the doc.
// Image fields point at the Figma assets in src/assets so the page matches the design;
// the real API returns CDN URLs in the same fields.
import heroSofa from '../../assets/hero-sofa.png';
import featuredChair from '../../assets/featured-chair.png';
import featuredChairAlt from '../../assets/featured-hover-chair.png';
import latestChair from '../../assets/latest-chair-1.png';
import latestChairAlt from '../../assets/latest-chair-hover.png';

export const announcementBar = {
  contact: { email: 'mhhasanul@gmail.com', phone: '(12345)67890' },
  languages: [
    { code: 'en', label: 'English', default: true },
    { code: 'bn', label: 'Bangla', default: false },
  ],
  currencies: [
    { code: 'USD', symbol: '$', default: true },
    { code: 'INR', symbol: '₹', default: false },
  ],
  links: [
    { label: 'Login', url: '/login' },
    { label: 'Register', url: '/register' },
  ],
  social: [
    { platform: 'facebook', url: 'https://facebook.com/hekto' },
    { platform: 'instagram', url: 'https://instagram.com/hekto' },
    { platform: 'twitter', url: 'https://twitter.com/hekto' },
  ],
};

export const navigationMenu = {
  logo: { text: 'Hekto', imageUrl: 'https://placehold.co/100x40/png?text=Hekto' },
  menu: [
    {
      label: 'Home',
      url: '/',
      children: [
        { label: 'Home v1', url: '/' },
        { label: 'Home v2', url: '/home-2' },
      ],
    },
    { label: 'Pages', url: '/pages', children: [] },
    { label: 'Products', url: '/products', children: [] },
    { label: 'Blog', url: '/blog', children: [] },
    { label: 'Shop', url: '/shop', children: [] },
    { label: 'Contact', url: '/contact', children: [] },
  ],
};

export const searchIndex = [
  { id: 'p_101', name: 'Comfort Handy Craft', type: 'product', thumbnail: latestChair, price: 42.0 },
  { id: 'p_201', name: 'Cantilever Chair', type: 'product', thumbnail: featuredChair, price: 42.0 },
  { id: 'p_302', name: 'Executive Seat Chair', type: 'product', thumbnail: latestChairAlt, price: 32.0 },
  { id: 'p_303', name: 'Mini LCD Sofa', type: 'product', thumbnail: heroSofa, price: 139.0 },
  { id: 'c_12', name: 'Wing Chair', type: 'category', url: '/category/wing-chair' },
  { id: 'c_13', name: 'Sofa', type: 'category', url: '/category/sofa' },
];

export const cartSummary = {
  cart: { itemCount: 3, subtotal: 164.0, currency: 'USD' },
  wishlist: { itemCount: 2 },
};

const heroText =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Magna in est adipiscing in phasellus non in justo.';

export const heroBanners = {
  slides: [
    {
      id: 'hero_1',
      eyebrow: 'Best Furniture For Your Castle....',
      title: 'New Furniture Collection Trends in 2020',
      description: heroText,
      badge: { text: '50% off', visible: true },
      cta: { label: 'Shop Now', url: '/products?collection=new' },
      image: heroSofa,
      backgroundColor: '#F2F0FF',
      order: 1,
    },
    {
      id: 'hero_2',
      eyebrow: 'Best Furniture For Your Castle....',
      title: 'Big Sale On All Products',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      badge: { text: '30% off', visible: true },
      cta: { label: 'Shop Now', url: '/products?sale=true' },
      image: heroSofa,
      backgroundColor: '#F2F0FF',
      order: 2,
    },
    {
      id: 'hero_3',
      eyebrow: 'Best Furniture For Your Castle....',
      title: 'Comfort That Fits Every Room',
      description: heroText,
      badge: { text: '', visible: false },
      cta: { label: 'Shop Now', url: '/products' },
      image: heroSofa,
      backgroundColor: '#F2F0FF',
      order: 3,
    },
  ],
};

export const featuredProducts = [1, 2, 3, 4].map(n => ({
  id: `p_20${n}`,
  name: 'Cantilever Chair',
  code: `Y52320${n}`,
  image: n % 2 ? featuredChair : featuredChairAlt,
  price: 42.0,
  originalPrice: n === 1 ? 65.0 : null,
  currency: 'USD',
  rating: 4.5,
  reviewCount: 24,
  colors: ['#05E6B7', '#F701A8', '#00009D'],
  badge: n === 1 ? 'SALE' : null,
  inStock: true,
  url: `/product/cantilever-chair-${n}`,
}));

export const latestTabs = [
  { key: 'new-arrival', label: 'New Arrival' },
  { key: 'best-seller', label: 'Best Seller' },
  { key: 'featured', label: 'Featured' },
  { key: 'special-offer', label: 'Special Offer' },
];

const latestNames = {
  'new-arrival': ['Comfort Handy Craft', 'Classic Wood Chair', 'Velvet Lounge Chair', 'Nordic Armchair', 'Soft Accent Chair', 'Studio Side Chair'],
  'best-seller': ['Executive Seat Chair', 'Comfort Handy Craft', 'Cantilever Chair', 'Ergo Desk Chair', 'Wing Back Chair', 'Rattan Lounge Chair'],
  featured: ['Cantilever Chair', 'Mini LCD Chair', 'Retro Bucket Chair', 'Comfort Handy Craft', 'Arc Armchair', 'Oak Dining Chair'],
  'special-offer': ['Rocking Chair', 'Velvet Lounge Chair', 'Comfort Handy Craft', 'Garden Chair', 'Bar Stool', 'Kids Chair'],
};

export const latestProducts = Object.fromEntries(
  Object.entries(latestNames).map(([tab, names], t) => [
    tab,
    names.map((name, i) => ({
      id: `p_3${t}${i}`,
      name,
      image: i % 2 ? latestChairAlt : latestChair,
      price: 42.0,
      originalPrice: 65.0,
      currency: 'USD',
      rating: 4.0,
      badge: i % 3 === 1 ? 'SALE' : null,
      inStock: true,
      url: `/product/${name.toLowerCase().replace(/\s+/g, '-')}`,
    })),
  ]),
);

const serviceText = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Massa purus gravida.';

export const services = {
  heading: 'What Shopex Offer!',
  services: [
    { id: 'svc_1', icon: 'https://placehold.co/65x65/png?text=Truck', title: '24/7 Support', description: serviceText },
    { id: 'svc_2', icon: 'https://placehold.co/65x65/png?text=Cash', title: 'Cashback', description: serviceText },
    { id: 'svc_3', icon: 'https://placehold.co/65x65/png?text=Quality', title: 'Premium Quality', description: serviceText },
    { id: 'svc_4', icon: 'https://placehold.co/65x65/png?text=Delivery', title: 'Free Delivery', description: serviceText },
  ],
};
