const request = require('supertest');
const path = require('path');
const fs = require('fs');

// Use the real app but prevent server start in test mode
process.env.NODE_ENV = 'test';
const app = require('../src/index');

const DATA_PATH = path.join(__dirname, '../../data/items.json');
let originalContent = '';

function readItems() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

describe('Items routes', () => {
  beforeAll(() => {
    originalContent = fs.readFileSync(DATA_PATH, 'utf8');
  });

  afterAll(() => {
    fs.writeFileSync(DATA_PATH, originalContent, 'utf8');
  });
  test('GET /api/items returns all items', async () => {
    const res = await request(app).get('/api/items');
    expect(res.status).toBe(200);
    const items = readItems();
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(items.length);
  });

  test('GET /api/items supports limit and q filtering', async () => {
    const res = await request(app).get('/api/items').query({ limit: 2, q: 'desk' });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeLessThanOrEqual(2);
    if (res.body.length > 0) {
      expect(res.body[0].name.toLowerCase()).toContain('desk');
    }
  });

  test('GET /api/items/:id returns the item when found', async () => {
    const items = readItems();
    const id = items[0].id;
    const res = await request(app).get(`/api/items/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(id);
  });

  test('GET /api/items/:id returns 404 when not found', async () => {
    const res = await request(app).get('/api/items/999999');
    expect(res.status).toBe(404);
  });

  test('POST /api/items creates a new item', async () => {
    const newItem = { name: 'Test Item', category: 'Test', price: 123 };
    const res = await request(app).post('/api/items').send(newItem);
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.name).toBe(newItem.name);
  });
});


