import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createServer } from 'http';
import { Server } from 'socket.io';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

app.use(express.json());

// Database Setup
const db = new Database('millenium_food.db');

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone_number TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS Roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role_name TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS Categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS Dishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image_url TEXT,
    is_available BOOLEAN DEFAULT 1,
    FOREIGN KEY(category_id) REFERENCES Categories(id)
  );

  CREATE TABLE IF NOT EXISTS Tables_Restaurant (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_number TEXT UNIQUE NOT NULL,
    capacity INTEGER NOT NULL,
    pos_x INTEGER NOT NULL,
    pos_y INTEGER NOT NULL,
    status TEXT DEFAULT 'Disponible'
  );

  CREATE TABLE IF NOT EXISTS Orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total_price REAL NOT NULL,
    delivery_address TEXT,
    geo_coordinates TEXT,
    status TEXT DEFAULT 'En attente',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES Users(id)
  );

  CREATE TABLE IF NOT EXISTS Order_Items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    dish_id INTEGER,
    quantity INTEGER NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY(order_id) REFERENCES Orders(id),
    FOREIGN KEY(dish_id) REFERENCES Dishes(id)
  );

  CREATE TABLE IF NOT EXISTS Reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    table_id INTEGER,
    reservation_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    status TEXT DEFAULT 'En attente',
    FOREIGN KEY(user_id) REFERENCES Users(id),
    FOREIGN KEY(table_id) REFERENCES Tables_Restaurant(id)
  );

  CREATE TABLE IF NOT EXISTS Promos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    discount_percent INTEGER NOT NULL,
    expiry_date DATETIME NOT NULL
  );
`);

// Insert default roles if they don't exist
const checkRoles = db.prepare('SELECT COUNT(*) as count FROM Roles').get() as { count: number };
if (checkRoles.count === 0) {
  const insertRole = db.prepare('INSERT INTO Roles (role_name) VALUES (?)');
  insertRole.run('Client');
  insertRole.run('Restaurateur');
  insertRole.run('Admin');
}

// Insert some default tables for the interactive map
const checkTables = db.prepare('SELECT COUNT(*) as count FROM Tables_Restaurant').get() as { count: number };
if (checkTables.count === 0) {
  const insertTable = db.prepare('INSERT INTO Tables_Restaurant (table_number, capacity, pos_x, pos_y) VALUES (?, ?, ?, ?)');
  insertTable.run('T1', 2, 100, 100);
  insertTable.run('T2', 4, 300, 100);
  insertTable.run('T3', 2, 100, 300);
  insertTable.run('T4', 6, 300, 300);
  insertTable.run('T5', 8, 500, 200);
}

// API Routes

// --- Orders API ---
app.get('/api/orders', (req, res) => {
  const orders = db.prepare('SELECT * FROM Orders ORDER BY created_at DESC').all();
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { user_id, total_price, delivery_address, geo_coordinates, items } = req.body;
  
  const insertOrder = db.prepare('INSERT INTO Orders (user_id, total_price, delivery_address, geo_coordinates) VALUES (?, ?, ?, ?)');
  const insertOrderItem = db.prepare('INSERT INTO Order_Items (order_id, dish_id, quantity, subtotal) VALUES (?, ?, ?, ?)');
  
  const transaction = db.transaction(() => {
    const orderResult = insertOrder.run(user_id, total_price, delivery_address, geo_coordinates);
    const orderId = orderResult.lastInsertRowid;
    
    for (const item of items) {
      insertOrderItem.run(orderId, item.dish_id, item.quantity, item.subtotal);
    }
    
    return orderId;
  });
  
  try {
    const orderId = transaction();
    const newOrder = db.prepare('SELECT * FROM Orders WHERE id = ?').get(orderId);
    
    // Emit real-time event to Restaurateur
    io.emit('new_order', newOrder);
    
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.put('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  try {
    db.prepare('UPDATE Orders SET status = ? WHERE id = ?').run(status, id);
    const updatedOrder = db.prepare('SELECT * FROM Orders WHERE id = ?').get(id);
    
    // Emit real-time event for tracking
    io.emit('order_status_update', updatedOrder);
    
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// --- Reservations API ---
app.get('/api/tables', (req, res) => {
  const tables = db.prepare('SELECT * FROM Tables_Restaurant').all();
  res.json(tables);
});

app.post('/api/reservations', (req, res) => {
  const { user_id, table_id, reservation_date, time_slot } = req.body;
  
  try {
    // Check if table is available
    const existing = db.prepare('SELECT * FROM Reservations WHERE table_id = ? AND reservation_date = ? AND time_slot = ? AND status != "Annulée"').get(table_id, reservation_date, time_slot);
    if (existing) {
      return res.status(400).json({ error: 'Table already reserved for this time slot' });
    }
    
    const result = db.prepare('INSERT INTO Reservations (user_id, table_id, reservation_date, time_slot) VALUES (?, ?, ?, ?)').run(user_id, table_id, reservation_date, time_slot);
    
    // Update table status
    db.prepare('UPDATE Tables_Restaurant SET status = "Réservée" WHERE id = ?').run(table_id);
    
    const newReservation = db.prepare('SELECT * FROM Reservations WHERE id = ?').get(result.lastInsertRowid);
    
    // Emit real-time event to update table map
    io.emit('table_status_update', { table_id, status: 'Réservée' });
    
    res.status(201).json(newReservation);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create reservation' });
  }
});

// Socket.io connections
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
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
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist/index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, () => {
    console.log(\`Server running on http://0.0.0.0:\${PORT}\`);
  });
}

startServer();
