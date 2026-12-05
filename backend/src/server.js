import http from 'http';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { connectDB } from './config/db.js';
import { initSocketIO } from './socket/socketHandler.js';
import { initEmailService } from './services/notificationService.js';

import authRoutes from './routes/authRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import grievanceRoutes from './routes/grievanceRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

const app = express();
const server = http.createServer(app);

// Initialize Free Services
await connectDB();
await initEmailService();

// Initialize Socket.io
const io = initSocketIO(server);
app.set('io', io);

// Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Request Logger in Dev
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/public', publicRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ success: true, message: 'CampusVoice API is running', health: '/api/health' });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    system: 'CampusVoice Grievance Management API',
    timestamp: new Date().toISOString(),
    services: {
      database: 'connected',
      realtime: 'socket.io active',
      emailNotification: 'free nodemailer active',
    },
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(`[Error] ${err.stack || err.message}`);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const startServer = (initialPort) => {
  let port = Number(initialPort) || 5001;

  server.listen(port, () => {
    console.log(`\n=================================================`);
    console.log(`🚀 CampusVoice Backend Server running on port ${port}`);
    console.log(`📡 WebSocket server initialized with Socket.io`);
    console.log(`🔔 Free Notification engine ready`);
    console.log(`🔗 Health Check: http://localhost:${port}/api/health`);
    console.log(`=================================================\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Server] Port ${port} is occupied. Attempting port ${port + 1}...`);
      port += 1;
      server.listen(port);
    } else {
      console.error('[Server Error]', err);
    }
  });
};

const PORT = process.env.PORT || 5001;
if (!process.env.VERCEL) {
  startServer(PORT);
}

export { app, server, io };
export default app;
