// Express entrypoint. Exports app; only listens when run directly.
// Never auto-start during tooling: `node src/index.js` to run manually.
require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const projectsRouter = require('./routes/projects');
const keysRouter = require('./routes/keys');
const otpRouter = require('./routes/otp');
const sharesRouter = require('./routes/shares');
const shareAccessRouter = require('./routes/shareAccess');
const { auth } = require('./auth');
const { isOtpGateDisabled } = require('./otp');
const { toNodeHandler } = require('better-auth/node');

const app = express();
app.use(helmet());
app.use(cors({
  origin: (process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174').split(','),
  credentials: true,
}));
app.all('/api/auth/*splat', toNodeHandler(auth));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));

// Public runtime flags, read-only and secret-free. Lets the client render the
// real lock state instead of guessing whether step-up is on.
app.get('/api/config', (_req, res) => res.json({ otpGateDisabled: isOtpGateDisabled() }));

app.use('/api/projects', projectsRouter);
app.use('/api/keys', keysRouter);
app.use('/api/otp', otpRouter);
app.use('/api/shares', sharesRouter);
app.use('/api/share', shareAccessRouter);

// The Vite build is packaged in the same image by Pxxl. Serve the dashboard
// from the root hostname while keeping all /api/* traffic on the Express API.
const clientDist = path.join(__dirname, '../client/dist');
app.use(express.static(clientDist));
app.get('*splat', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'));
});

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const msg = err && err.message ? err.message : 'Internal error';
  res.status(500).json({ error: msg });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => console.log(`env server on :${port}`));
}

module.exports = app;
