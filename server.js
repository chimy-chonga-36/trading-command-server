import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { RateLimiterMemory } from 'rate-limiter-flexible';

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('tiny'));

let state = {
  ts: 0,
  commands: []
};

// basic rate limit
const limiter = new RateLimiterMemory({ points: 30, duration: 10 });
app.use(async (req, res, next) => {
  try {
    await limiter.consume(req.ip);
    next();
  } catch {
    res.status(429).json({ error: 'Too many requests' });
  }
});

function auth(req, res, next) {
  if (!ADMIN_TOKEN) return res.status(500).json({ error: 'ADMIN_TOKEN not set' });
  const header = req.headers['authorization'] || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (token !== ADMIN_TOKEN) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

app.get('/commands.json', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(state);
});

app.post('/set', auth, (req, res) => {
  const { ts, commands } = req.body || {};
  if (!Array.isArray(commands)) return res.status(400).json({ error: 'commands must be array' });
  const now = Math.floor(Date.now()/1000);
  state.ts = Number.isInteger(ts) ? ts : now;
  state.commands = commands.map(String);
  res.json({ ok: true, state });
});

app.post('/append', auth, (req, res) => {
  const { cmd } = req.body || {};
  if (!cmd) return res.status(400).json({ error: 'cmd required' });
  const now = Math.floor(Date.now()/1000);
  state.ts = now;
  state.commands.push(String(cmd));
  res.json({ ok: true, state });
});

app.post('/pause', auth, (_req, res) => {
  const now = Math.floor(Date.now()/1000);
  state = { ts: now, commands: ['PAUSE'] };
  res.json({ ok: true, state });
});

app.post('/resume', auth, (_req, res) => {
  const now = Math.floor(Date.now()/1000);
  state = { ts: now, commands: ['RESUME'] };
  res.json({ ok: true, state });
});

app.get('/', (_req, res) => res.json({ ok: true, endpoints: ['/commands.json','POST /set','POST /append','POST /pause','POST /resume'] }));

app.listen(PORT, () => console.log(`Command server listening on :${PORT}`));
