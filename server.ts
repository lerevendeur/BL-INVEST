import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' }
});

// State
const users: Record<string, any> = {};
const recentTrades: any[] = [];

function generateInitialHistory(basePrice: number) {
  let currentPrice = basePrice * 0.8;
  const history = [];
  const now = Date.now();
  for (let i = 40; i > 0; i--) {
    currentPrice = currentPrice * (1 + (Math.random() * 0.04 - 0.018));
    history.push({
      time: now - (i * 3000),
      price: Number(currentPrice.toFixed(2))
    });
  }
  history.push({ time: now, price: basePrice });
  return history;
}

const stocks = [
  { id: 'laiterie', name: 'LAITERIE DE NATH', price: 1.00, history: generateInitialHistory(1.00) },
  { id: 'boule', name: 'BOULE À MARIE', price: 1.00, history: generateInitialHistory(1.00) },
  { id: 'parfum', name: 'PARFUM D\'EMELINE', price: 1.00, history: generateInitialHistory(1.00) },
  { id: 'crop', name: 'CROP TOP LUCILE', price: 1.00, history: generateInitialHistory(1.00) },
  { id: 'crepe', name: 'CRÊPE AU CACA D\'ESTELLE', price: 1.00, history: generateInitialHistory(1.00) },
];

// Background fluctuation
setInterval(() => {
  stocks.forEach(stock => {
    const fluctuation = 1 + (Math.random() * 0.01 - 0.005);
    stock.price = Number((stock.price * fluctuation).toFixed(2));
    stock.history.push({ time: Date.now(), price: stock.price });
    if (stock.history.length > 100) stock.history.shift();
  });
  io.emit('stocksUpdated', stocks);
}, 3000);

io.on('connection', (socket) => {
  socket.on('login', (username: string, callback) => {
    if (!users[username]) {
      users[username] = { username, balance: 0, hasUsedPromo: false, portfolio: {}, highScore: 0 };
    }
    const leaderboard = Object.values(users)
      .map(u => ({ username: u.username, highScore: u.highScore || 0 }))
      .sort((a, b) => b.highScore - a.highScore);
      
    callback({ user: users[username], stocks, recentTrades, leaderboard });
  });

  socket.on('applyPromo', ({ username, code }, callback) => {
    const user = users[username];
    if (!user) return callback({ error: 'User not found' });
    if (user.hasUsedPromo) return callback({ error: 'Code promo déjà utilisé' });
    if (code.trim().toLowerCase() !== 'lesbouledemarin') return callback({ error: 'Code invalide' });
    
    user.balance += 500;
    user.hasUsedPromo = true;
    callback({ success: true, user });
  });

  socket.on('updateHighScore', ({ username, score }) => {
    if (users[username]) {
      if (!users[username].highScore || score > users[username].highScore) {
        users[username].highScore = score;
        const leaderboard = Object.values(users)
          .map(u => ({ username: u.username, highScore: u.highScore || 0 }))
          .sort((a, b) => b.highScore - a.highScore);
        io.emit('leaderboardUpdated', leaderboard);
      }
    }
  });

  socket.on('dinoReward', ({ username }, callback) => {
    const user = users[username];
    if (!user) return callback({ error: 'User not found' });
    
    user.balance += 5;
    callback({ success: true, user });
  });

  socket.on('trade', ({ username, stockId, amountCR, type }, callback) => {
    const user = users[username];
    const stock = stocks.find(s => s.id === stockId);
    if (!user || !stock) return callback({ error: 'Invalid user or stock' });
    if (amountCR <= 0) return callback({ error: 'Montant invalide' });

    const currentPrice = stock.price;
    const shares = amountCR / currentPrice;

    if (type === 'buy') {
      if (user.balance < amountCR) return callback({ error: 'Fonds insuffisants' });
      user.balance -= amountCR;
      user.portfolio[stockId] = (user.portfolio[stockId] || 0) + shares;
      
      // Impact price: +5 CR per 50 CR invested
      const impact = (amountCR / 50) * 5;
      stock.price = Number((stock.price + impact).toFixed(2));
    } else if (type === 'sell') {
      const userShares = user.portfolio[stockId] || 0;
      if (userShares < shares) return callback({ error: 'Pas assez d\'actions à vendre' });
      user.portfolio[stockId] -= shares;
      user.balance += amountCR;
      
      // Impact price: -5 CR per 50 CR sold
      const impact = (amountCR / 50) * 5;
      stock.price = Number(Math.max(0.01, stock.price - impact).toFixed(2));
    }

    stock.history.push({ time: Date.now(), price: stock.price });
    if (stock.history.length > 100) stock.history.shift();

    // Record trade
    recentTrades.unshift({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      username,
      type,
      amountCR,
      stockName: stock.name,
      time: Date.now()
    });
    if (recentTrades.length > 50) recentTrades.pop();

    io.emit('stocksUpdated', stocks);
    io.emit('tradesUpdated', recentTrades);
    callback({ success: true, user });
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
