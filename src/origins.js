// Browser origins allowed to call the API with cookies.
// The canonical production origin is the user's own domain; on Pxxl the same
// build is also reachable at the generated project and service aliases.
const CUSTOM_ORIGIN = 'https://env.elzipodev.cv';
const PXXL_ORIGIN = 'https://env.pxxl.pro';
const PXXL_ALIAS_ORIGIN = 'https://web-env.pxxl.pro';

function isPxxl() {
  return Boolean(process.env.PXXL_ENV);
}

function appOrigin() {
  if (isPxxl()) return CUSTOM_ORIGIN;
  return (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
}

function allowedOrigins() {
  if (isPxxl()) {
    return [CUSTOM_ORIGIN, PXXL_ORIGIN, PXXL_ALIAS_ORIGIN];
  }
  return (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

module.exports = { appOrigin, allowedOrigins };
