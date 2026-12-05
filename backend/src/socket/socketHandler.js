import { Server } from 'socket.io';
import { verifyJwt } from '../utils/token.js';
import User from '../models/User.js';

export const initSocketIO = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PATCH'],
      credentials: true,
    },
  });

  // JWT Authentication Middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) {
        return next(new Error('Authentication error: Token required'));
      }

      const decoded = verifyJwt(token);
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`[Socket.io] Connected: ${socket.user.name} (${socket.user.role}) - ID: ${userId}`);

    // Join personal user room for targeted notifications
    socket.join(`user:${userId}`);

    // If user belongs to a department, join department room
    if (socket.user.department) {
      socket.join(`department:${socket.user.department.toString()}`);
    }

    // Complainant or officer joins a specific grievance room for live thread/updates
    socket.on('join:grievance', (grievanceId) => {
      socket.join(`grievance:${grievanceId}`);
    });

    socket.on('leave:grievance', (grievanceId) => {
      socket.leave(`grievance:${grievanceId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Disconnected: ${socket.user.name}`);
    });
  });

  return io;
};
