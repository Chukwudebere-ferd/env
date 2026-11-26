// In production the API shares the page's origin (custom domain or Pxxl host),
// so cookies stay first-party and no CORS is involved. The generated Vite
// service alias has no API behind it, so it calls the project host instead.
const DEV_API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const API_BASE = import.meta.env.DEV
  ? DEV_API
  : window.location.hostname === 'web-env.pxxl.pro'
    ? 'https://env.pxxl.pro'
    : window.location.origin;
