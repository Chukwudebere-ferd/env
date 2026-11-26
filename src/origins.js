// Browser origins allowed to call the API with cookies.
// The canonical app origin is CLIENT_URL. On Pxxl the same client build is also
// exposed at the generated service alias, so allow that origin there too.
function allowedOrigins() {
  const list = (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (process.env.PXXL_ENV && !list.includes('https://web-env.pxxl.pro')) {
    list.push('https://web-env.pxxl.pro');
  }
  return list;
}

module.exports = { allowedOrigins };
