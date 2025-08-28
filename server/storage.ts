import { type User, type InsertUser, type Event, type InsertEvent, type Task, type InsertTask, type EventWithTasks } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Events
  getEvent(id: string): Promise<Event | undefined>;
  getAllEvents(): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;

  // Tasks
  getTask(id: string): Promise<Task | undefined>;
  getTasksByEventId(eventId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  deleteTasksByEventId(eventId: string): Promise<void>;

  // Combined operations
  getEventWithTasks(id: string): Promise<EventWithTasks | undefined>;
  getAllEventsWithTasks(): Promise<EventWithTasks[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private events: Map<string, Event>;
  private tasks: Map<string, Task>;

  constructor() {
    this.users = new Map();
    this.events = new Map();
    this.tasks = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Create initial admin user
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: "admin123", // In production, this should be hashed
      role: "admin",
      name: "Jan Müller",
      email: "admin@techevents.de",
      initials: "JM"
    };
    this.users.set(adminUser.id, adminUser);

    // Create some additional users
    const users: User[] = [
      {
        id: randomUUID(),
        username: "tklein",
        password: "user123",
        role: "viewer",
        name: "T. Klein",
        email: "t.klein@techevents.de",
        initials: "TK"
      },
      {
        id: randomUUID(),
        username: "mschmidt",
        password: "user123",
        role: "viewer",
        name: "M. Schmidt",
        email: "m.schmidt@techevents.de",
        initials: "MS"
      },
      {
        id: randomUUID(),
        username: "lweber",
        password: "user123",
        role: "viewer",
        name: "L. Weber",
        email: "l.weber@techevents.de",
        initials: "LW"
      },
      {
        id: randomUUID(),
        username: "ahoffmann",
        password: "user123",
        role: "viewer",
        name: "A. Hoffmann",
        email: "a.hoffmann@techevents.de",
        initials: "AH"
      }
    ];

    users.forEach(user => this.users.set(user.id, user));
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Event methods
  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async getAllEvents(): Promise<Event[]> {
    return Array.from(this.events.values()).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const event: Event = { 
      ...insertEvent, 
      id, 
      createdAt: new Date()
    };
    this.events.set(id, event);
    return event;
  }

  async updateEvent(id: string, updateData: Partial<InsertEvent>): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;

    const updatedEvent = { ...event, ...updateData };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<boolean> {
    const deleted = this.events.delete(id);
    if (deleted) {
      await this.deleteTasksByEventId(id);
    }
    return deleted;
  }

  // Task methods
  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async getTasksByEventId(eventId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.eventId === eventId);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = { 
      ...insertTask, 
      id, 
      createdAt: new Date()
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updateData: Partial<InsertTask>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;

    const updatedTask = { ...task, ...updateData };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async deleteTasksByEventId(eventId: string): Promise<void> {
    const tasksToDelete = Array.from(this.tasks.entries())
      .filter(([_, task]) => task.eventId === eventId)
      .map(([id]) => id);
    
    tasksToDelete.forEach(id => this.tasks.delete(id));
  }

  // Combined operations
  async getEventWithTasks(id: string): Promise<EventWithTasks | undefined> {
    const event = await this.getEvent(id);
    if (!event) return undefined;

    const tasks = await this.getTasksByEventId(id);
    const tasksWithUsers = await Promise.all(
      tasks.map(async (task) => ({
        ...task,
        assignedUser: task.assignedUserId ? await this.getUser(task.assignedUserId) : undefined
      }))
    );

    return { ...event, tasks: tasksWithUsers };
  }

  async getAllEventsWithTasks(): Promise<EventWithTasks[]> {
    const events = await this.getAllEvents();
    return Promise.all(
      events.map(async (event) => {
        const eventWithTasks = await this.getEventWithTasks(event.id);
        return eventWithTasks!;
      })
    );
  }
}

export const storage = new MemStorage();
