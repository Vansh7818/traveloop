import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import Database from 'better-sqlite3';
import { io } from '../index';

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });
const router = express.Router();

// Get all trips
router.get('/', async (req: Request, res: Response) => {
  try {
    const trips = await prisma.trip.findMany({
      include: {
        stops: {
          include: { activities: true }
        }
      }
    });
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching trips' });
  }
});

// Get single trip
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const trip = await prisma.trip.findUnique({
      where: { id: req.params.id as string },
      include: {
        stops: {
          include: { activities: true },
          orderBy: { orderIndex: 'asc' }
        },
        checklists: true,
        notes: true
      }
    });
    res.json(trip);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching trip' });
  }
});

// Create a trip
router.post('/', async (req: Request, res: Response) => {
  try {
    const { userId, name, startDate, endDate, description } = req.body;
    const newTrip = await prisma.trip.create({
      data: { userId, name, startDate: new Date(startDate), endDate: new Date(endDate), description },
    });
    res.status(201).json(newTrip);
  } catch (error) {
    res.status(500).json({ error: 'Error creating trip' });
  }
});

// Add a stop to a trip
router.post('/:tripId/stops', async (req: Request, res: Response) => {
  try {
    const { city, startDate, endDate, orderIndex } = req.body;
    const stop = await prisma.stop.create({
      data: { tripId: req.params.tripId as string, city, startDate: new Date(startDate), endDate: new Date(endDate), orderIndex }
    });
    io.to(`trip_${req.params.tripId}`).emit('trip_updated');
    res.status(201).json(stop);
  } catch (error) {
    res.status(500).json({ error: 'Error creating stop' });
  }
});

// Add an activity to a stop
router.post('/stops/:stopId/activities', async (req: Request, res: Response) => {
  try {
    const { name, type, cost, duration, time } = req.body;
    const activity = await prisma.activity.create({
      data: { 
        stopId: req.params.stopId as string, 
        name, 
        type, 
        cost: parseFloat(cost) || 0, 
        duration: parseInt(duration) || null,
        time: time ? new Date(time) : null
      }
    });
    
    // Fetch the stop to get the tripId for the socket room
    const stopRecord = await prisma.stop.findUnique({ where: { id: req.params.stopId as string }});
    if (stopRecord) {
      io.to(`trip_${stopRecord.tripId}`).emit('trip_updated');
    }
    
    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ error: 'Error creating activity' });
  }
});

// Add a checklist item
router.post('/:tripId/checklist', async (req: Request, res: Response) => {
  try {
    const { item, category } = req.body;
    const checklistItem = await prisma.checklistItem.create({
      data: { tripId: req.params.tripId as string, item, category }
    });
    io.to(`trip_${req.params.tripId}`).emit('trip_updated');
    res.status(201).json(checklistItem);
  } catch (error) {
    res.status(500).json({ error: 'Error creating checklist item' });
  }
});

// Toggle checklist item
router.put('/checklist/:itemId', async (req: Request, res: Response) => {
  try {
    const { isPacked } = req.body;
    const checklistItem = await prisma.checklistItem.update({
      where: { id: req.params.itemId as string },
      data: { isPacked }
    });
    io.to(`trip_${checklistItem.tripId}`).emit('trip_updated');
    res.json(checklistItem);
  } catch (error) {
    res.status(500).json({ error: 'Error updating checklist item' });
  }
});

// Add a note
router.post('/:tripId/notes', async (req: Request, res: Response) => {
  try {
    const { content } = req.body;
    const note = await prisma.note.create({
      data: { tripId: req.params.tripId as string, content }
    });
    io.to(`trip_${req.params.tripId}`).emit('trip_updated');
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ error: 'Error creating note' });
  }
});

export default router;
