import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import tasksRouter from './routes/tasks.js';
import authRouter from './routes/auth.js';

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log(' MongoDB connecté'))
  .catch(err => console.error(' MongoDB erreur:', err));

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);

const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: '*' }
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  console.log(`Socket connecté: ${socket.id} userId: ${socket.userId}`);
  socket.on('taskCreated', (task) => socket.broadcast.emit('taskCreated', task));
  socket.on('taskUpdated', (task) => socket.broadcast.emit('taskUpdated', task));
  socket.on('taskDeleted', (id) => socket.broadcast.emit('taskDeleted', id));
});

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => console.log(`🚀 Serveur sur http://localhost:${PORT}`));