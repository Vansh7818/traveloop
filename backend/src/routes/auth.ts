import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'hackathon_secret_key';

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword }
    });

    // Create token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Error registering user' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Create token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Error logging in' });
  }
});

// Google OAuth Login/Signup (Real - blocked without valid client ID)
router.post('/google', async (req: Request, res: Response) => {
  const { credential } = req.body;
  try {
    // In a real app, verify the token with Google:
    // const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: '...' });
    // const payload = ticket.getPayload();
    
    // For this hackathon mock (since we use a fake client ID), we'll decode the JWT manually
    // The credential sent by @react-oauth/google is a JWT. We can extract email/name.
    const [header, payloadB64] = credential.split('.');
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64').toString());
    
    const { email, name, sub: googleId } = payload;
    
    let user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      // Create user if they don't exist
      user = await prisma.user.create({
        data: {
          email,
          name,
          password: await bcrypt.hash(googleId, 10) // Mock password
        }
      });
    }
    
    const token = jwt.encode({ id: user.id }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(500).json({ error: 'Google Authentication failed' });
  }
});

// Mock Google Login (For Hackathon Demo without Client ID)
router.post('/google-mock', async (req: Request, res: Response) => {
  try {
    const email = 'demo.user@gmail.com';
    const name = 'Demo Google User';
    const googleId = 'mock-google-id-123';
    
    let user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name,
          password: await bcrypt.hash(googleId, 10)
        }
      });
    }
    
    const token = jwt.encode({ id: user.id }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Mock Google Auth failed' });
  }
});

export default router;
