import express, { Request, Response } from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import tripsRouter from './routes/trips';
import authRouter from './routes/auth';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import Database from 'better-sqlite3';

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
export const prisma = new PrismaClient({ adapter });

const app = express();
const httpServer = createServer(app);
export const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Pass io to routes if needed, or handle events globally
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join_trip', (tripId) => {
    socket.join(`trip_${tripId}`);
    console.log(`Socket ${socket.id} joined trip ${tripId}`);
  });

  socket.on('leave_trip', (tripId) => {
    socket.leave(`trip_${tripId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.use('/api/auth', authRouter);
app.use('/api/trips', tripsRouter);

app.get('/', (req: Request, res: Response) => {
  res.send('Traveloop API is running (Real-time Enabled)!');
});

httpServer.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
