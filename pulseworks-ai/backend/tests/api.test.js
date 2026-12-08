import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = 'pulseworks-test-secret';
process.env.NODE_ENV = 'test';

let mongo;
let createApp;
let app;
let User;
let Task;
let ActivityLog;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  ({ createApp } = await import('../src/app.js'));
  ({ default: User } = await import('../src/models/User.js'));
  ({ default: Task } = await import('../src/models/Task.js'));
  ({ default: ActivityLog } = await import('../src/models/ActivityLog.js'));
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Task.deleteMany({}),
    ActivityLog.deleteMany({})
  ]);
});

describe('registration API', () => {
  test('registers a valid first account as admin', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test Admin', email: 'admin@example.test', password: 'secure-pass-123' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Test Admin', email: 'admin@example.test', role: 'admin' });
    expect(response.headers['set-cookie'][0]).toContain('token=');
  });

  test('rejects invalid registration data', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'admin@example.test', password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/8-character password/);
  });

  test('rejects a duplicate email', async () => {
    const agent = request.agent(app);
    const details = { name: 'Test Admin', email: 'admin@example.test', password: 'secure-pass-123' };
    await agent.post('/api/auth/register').send(details);
    const response = await agent.post('/api/auth/register').send(details);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Email is already registered');
  });
});

describe('login API', () => {
  test('logs in with valid credentials', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register')
      .send({ name: 'Test Admin', email: 'admin@example.test', password: 'secure-pass-123' });

    const response = await agent.post('/api/auth/login')
      .send({ email: 'admin@example.test', password: 'secure-pass-123' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ email: 'admin@example.test', role: 'admin' });
    expect(response.headers['set-cookie'][0]).toContain('token=');
  });

  test('rejects invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'missing@example.test', password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid email or password');
  });
});

describe('dashboard API', () => {
  test('requires authentication', async () => {
    const response = await request(app).get('/api/dashboard');
    expect(response.status).toBe(401);
  });

  test('returns task totals, recent tasks, and activity for the signed-in user', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register')
      .send({ name: 'Test Admin', email: 'admin@example.test', password: 'secure-pass-123' });
    const user = await User.findOne({ email: 'admin@example.test' });
    await Task.create([
      { title: 'Todo item', createdBy: user._id, status: 'todo', priority: 'low' },
      { title: 'Doing item', createdBy: user._id, status: 'doing', priority: 'medium' },
      { title: 'Done item', createdBy: user._id, status: 'done', priority: 'high' }
    ]);
    await ActivityLog.create({ actor: user._id, action: 'created', entity: 'task' });

    const response = await agent.get('/api/dashboard');

    expect(response.status).toBe(200);
    expect(response.body.stats).toEqual({ total: 3, toDo: 1, inProgress: 1, completed: 1 });
    expect(response.body.tasks).toHaveLength(3);
    expect(response.body.activity).toHaveLength(1);
  });
});

describe('analytics API', () => {
  test('requires authentication', async () => {
    const response = await request(app).get('/api/analytics');
    expect(response.status).toBe(401);
  });

  test('returns status and priority totals for authorized users', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register')
      .send({ name: 'Test Admin', email: 'admin@example.test', password: 'secure-pass-123' });
    const user = await User.findOne({ email: 'admin@example.test' });
    await Task.create([
      { title: 'Todo item', createdBy: user._id, status: 'todo', priority: 'low' },
      { title: 'Doing item', createdBy: user._id, status: 'doing', priority: 'medium' },
      { title: 'Done item', createdBy: user._id, status: 'done', priority: 'high' }
    ]);

    const response = await agent.get('/api/analytics');

    expect(response.status).toBe(200);
    expect(response.body.totalTasks).toBe(3);
    expect(response.body.byStatus).toEqual([
      { status: 'doing', count: 1 },
      { status: 'done', count: 1 },
      { status: 'todo', count: 1 }
    ]);
    expect(response.body.byPriority).toEqual([
      { priority: 'high', count: 1 },
      { priority: 'low', count: 1 },
      { priority: 'medium', count: 1 }
    ]);
  });
});
