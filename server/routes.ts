import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertEventSchema, insertTaskSchema } from "@shared/schema";
import { sendMessageSchema, type ChatMessage } from "@shared/chat-schema";
import { z } from "zod";
import { randomUUID } from "crypto";

const loginSchema = z.object({
  username: z.string(),
  password: z.string()
});

const eventWithTasksSchema = insertEventSchema.extend({
  tasks: z.array(z.object({
    title: z.string(),
    assignedUserId: z.string().optional()
  })).optional()
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Simple session storage for demo purposes
  const sessions = new Map<string, { userId: string, expires: Date }>();
  
  // Chat storage
  const chatMessages: ChatMessage[] = [];
  const chatClients = new Map<WebSocket, { userId: string, username: string }>();

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    const sessionId = req.headers.authorization?.replace('Bearer ', '');
    if (!sessionId) {
      return res.status(401).json({ message: 'No session provided' });
    }

    const session = sessions.get(sessionId);
    if (!session || session.expires < new Date()) {
      sessions.delete(sessionId);
      return res.status(401).json({ message: 'Session expired' });
    }

    req.userId = session.userId;
    next();
  };

  // Middleware to check admin role
  const requireAdmin = async (req: any, res: any, next: any) => {
    const user = await storage.getUser(req.userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    req.user = user;
    next();
  };

  // Auth routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const sessionId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      
      sessions.set(sessionId, { userId: user.id, expires });

      res.json({ 
        sessionId,
        user: { 
          id: user.id, 
          username: user.username, 
          name: user.name, 
          email: user.email, 
          role: user.role,
          initials: user.initials
        }
      });
    } catch (error) {
      res.status(400).json({ message: 'Invalid request data' });
    }
  });

  app.post('/api/auth/logout', requireAuth, (req, res) => {
    const sessionId = req.headers.authorization?.replace('Bearer ', '');
    if (sessionId) {
      sessions.delete(sessionId);
    }
    res.json({ message: 'Logged out successfully' });
  });

  app.get('/api/auth/me', requireAuth, async (req, res) => {
    const user = await storage.getUser(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ 
      id: user.id, 
      username: user.username, 
      name: user.name, 
      email: user.email, 
      role: user.role,
      initials: user.initials
    });
  });

  // Event routes
  app.get('/api/events', requireAuth, async (req, res) => {
    try {
      const events = await storage.getAllEventsWithTasks();
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch events' });
    }
  });

  app.get('/api/events/:id', requireAuth, async (req, res) => {
    try {
      const event = await storage.getEventWithTasks(req.params.id);
      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch event' });
    }
  });

  app.post('/api/events', requireAuth, requireAdmin, async (req, res) => {
    try {
      const data = eventWithTasksSchema.parse(req.body);
      const { tasks, ...eventData } = data;

      const event = await storage.createEvent(eventData);

      // Create tasks if provided
      if (tasks && tasks.length > 0) {
        for (const taskData of tasks) {
          await storage.createTask({
            ...taskData,
            eventId: event.id
          });
        }
      }

      const eventWithTasks = await storage.getEventWithTasks(event.id);
      res.status(201).json(eventWithTasks);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: 'Invalid event data', errors: error.errors });
      } else {
        res.status(500).json({ message: 'Failed to create event' });
      }
    }
  });

  app.put('/api/events/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const data = eventWithTasksSchema.parse(req.body);
      const { tasks, ...eventData } = data;

      const updatedEvent = await storage.updateEvent(req.params.id, eventData);
      if (!updatedEvent) {
        return res.status(404).json({ message: 'Event not found' });
      }

      // Update tasks if provided
      if (tasks) {
        // Delete existing tasks and recreate them
        await storage.deleteTasksByEventId(req.params.id);
        
        for (const taskData of tasks) {
          await storage.createTask({
            ...taskData,
            eventId: req.params.id
          });
        }
      }

      const eventWithTasks = await storage.getEventWithTasks(req.params.id);
      res.json(eventWithTasks);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: 'Invalid event data', errors: error.errors });
      } else {
        res.status(500).json({ message: 'Failed to update event' });
      }
    }
  });

  app.delete('/api/events/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteEvent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Event not found' });
      }
      res.json({ message: 'Event deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete event' });
    }
  });

  // Users routes (for task assignment)
  app.get('/api/users', requireAuth, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const publicUsers = users.map(user => ({
        id: user.id,
        name: user.name,
        initials: user.initials,
        email: user.email,
        role: user.role
      }));
      res.json(publicUsers);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  });

  app.post('/api/users', requireAuth, requireAdmin, async (req, res) => {
    try {
      const { name, email, password, role, username } = req.body;
      
      console.log('Creating user with data:', { name, email, role, username });
      
      if (!name || !email || !password || !username) {
        console.log('Missing required fields:', { name: !!name, email: !!email, password: !!password, username: !!username });
        return res.status(400).json({ message: 'Missing required fields' });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        console.log('User already exists:', username);
        return res.status(400).json({ message: 'Benutzer existiert bereits' });
      }

      // Generate initials
      const initials = name.split(' ')
        .map((part: string) => part.charAt(0).toUpperCase())
        .join('')
        .substring(0, 2);

      const newUser = await storage.createUser({
        username,
        password,
        name,
        email,
        role: role || 'viewer',
        initials
      });

      console.log('User created successfully:', newUser.id);

      res.status(201).json({
        id: newUser.id,
        name: newUser.name,
        initials: newUser.initials,
        email: newUser.email,
        role: newUser.role
      });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ message: 'Failed to create user', error: error.message });
    }
  });

  // Chat routes
  app.get('/api/chat/messages', requireAuth, (req, res) => {
    try {
      // Return last 50 messages
      const recentMessages = chatMessages.slice(-50);
      res.json(recentMessages);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch chat messages' });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for chat
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws, req) => {
    console.log('WebSocket connection established');
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'auth') {
          // Authenticate WebSocket connection
          const session = sessions.get(message.sessionId);
          if (session && session.expires > new Date()) {
            const user = await storage.getUser(session.userId);
            if (user) {
              chatClients.set(ws, { 
                userId: user.id, 
                username: user.name 
              });
              ws.send(JSON.stringify({ type: 'auth', success: true }));
            }
          } else {
            ws.send(JSON.stringify({ type: 'auth', success: false }));
            ws.close();
          }
        } else if (message.type === 'message') {
          const clientInfo = chatClients.get(ws);
          if (!clientInfo) {
            ws.send(JSON.stringify({ type: 'error', message: 'Not authenticated' }));
            return;
          }
          
          // Validate message
          const validatedMessage = sendMessageSchema.parse(message.data);
          const user = await storage.getUser(clientInfo.userId);
          if (!user) return;
          
          // Create chat message
          const chatMessage: ChatMessage = {
            id: randomUUID(),
            userId: user.id,
            username: user.name,
            userInitials: user.initials,
            message: validatedMessage.message,
            timestamp: new Date()
          };
          
          // Store message
          chatMessages.push(chatMessage);
          
          // Keep only last 100 messages in memory
          if (chatMessages.length > 100) {
            chatMessages.splice(0, chatMessages.length - 100);
          }
          
          // Broadcast to all connected clients
          const broadcastMessage = JSON.stringify({
            type: 'message',
            data: chatMessage
          });
          
          chatClients.forEach((_, client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(broadcastMessage);
            }
          });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });
    
    ws.on('close', () => {
      chatClients.delete(ws);
      console.log('WebSocket connection closed');
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      chatClients.delete(ws);
    });
  });
  
  return httpServer;
}