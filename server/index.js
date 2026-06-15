import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const PORT = process.env.PORT || 3001;
const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] },
});

// In-memory store
const users = new Map(); // email -> { email, subscriptions: Set }
const sessions = new Map(); // token -> email
const socketToUser = new Map(); // socketId -> email

// Base prices for realistic starting values
const basePrices = {
  GOOG: 175.0,
  TSLA: 248.0,
  AMZN: 198.0,
  META: 585.0,
  NVDA: 135.0,
};

const currentPrices = { ...basePrices };

function randomPriceChange(current) {
  const changePercent = (Math.random() - 0.5) * 0.02; // ±1%
  return Math.max(0.01, current * (1 + changePercent));
}

function getOrCreateUser(email) {
  const normalized = email.toLowerCase().trim();
  if (!users.has(normalized)) {
    users.set(normalized, { email: normalized, subscriptions: new Set() });
  }
  return users.get(normalized);
}

// REST API
app.get('/api/stocks', (_req, res) => {
  res.json({ stocks: SUPPORTED_STOCKS });
});

app.post('/api/login', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required' });
  }
  const user = getOrCreateUser(email);
  const token = uuidv4();
  sessions.set(token, user.email);
  res.json({
    token,
    email: user.email,
    subscriptions: [...user.subscriptions],
  });
});

app.get('/api/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const email = sessions.get(token);
  if (!email) return res.status(401).json({ error: 'Unauthorized' });

  const user = users.get(email);
  res.json({
    email: user.email,
    subscriptions: [...user.subscriptions],
  });
});

// Socket.io
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  const email = sessions.get(token);
  if (!email) return next(new Error('Unauthorized'));
  socket.userEmail = email;
  next();
});

io.on('connection', (socket) => {
  const email = socket.userEmail;
  socketToUser.set(socket.id, email);
  const user = users.get(email);

  socket.emit('subscriptions', [...user.subscriptions]);
  socket.emit('prices', getPricesForUser(user));

  socket.on('subscribe', (ticker) => {
    const upper = ticker?.toUpperCase();
    if (!SUPPORTED_STOCKS.includes(upper)) {
      socket.emit('error', { message: `Unsupported stock: ${ticker}` });
      return;
    }
    user.subscriptions.add(upper);
    socket.emit('subscriptions', [...user.subscriptions]);
    socket.emit('prices', getPricesForUser(user));
  });

  socket.on('unsubscribe', (ticker) => {
    const upper = ticker?.toUpperCase();
    user.subscriptions.delete(upper);
    socket.emit('subscriptions', [...user.subscriptions]);
    socket.emit('prices', getPricesForUser(user));
  });

  socket.on('disconnect', () => {
    socketToUser.delete(socket.id);
  });
});

function getPricesForUser(user) {
  const prices = {};
  for (const ticker of user.subscriptions) {
    prices[ticker] = currentPrices[ticker];
  }
  return prices;
}

function broadcastPriceUpdates() {
  for (const ticker of SUPPORTED_STOCKS) {
    currentPrices[ticker] = randomPriceChange(currentPrices[ticker]);
  }

  const userEmails = new Set(socketToUser.values());
  for (const email of userEmails) {
    const user = users.get(email);
    if (!user || user.subscriptions.size === 0) continue;

    const updates = {};
    for (const ticker of user.subscriptions) {
      updates[ticker] = currentPrices[ticker];
    }

    for (const [socketId, socketEmail] of socketToUser) {
      if (socketEmail === email) {
        io.to(socketId).emit('priceUpdate', updates);
      }
    }
  }
}

setInterval(broadcastPriceUpdates, 1000);

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
