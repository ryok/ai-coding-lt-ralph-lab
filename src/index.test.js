const request = require('supertest');
const { app, resetTodos } = require('./index');

describe('TODO REST API', () => {
  beforeEach(() => {
    resetTodos();
  });

  describe('GET /todos', () => {
    it('should return empty array initially', async () => {
      const res = await request(app).get('/todos');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('should return all todos', async () => {
      await request(app).post('/todos').send({ title: 'Test 1' });
      await request(app).post('/todos').send({ title: 'Test 2' });

      const res = await request(app).get('/todos');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });
  });

  describe('GET /todos/:id', () => {
    it('should return a specific todo', async () => {
      const createRes = await request(app).post('/todos').send({ title: 'Test' });
      const id = createRes.body.id;

      const res = await request(app).get(`/todos/${id}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Test');
    });

    it('should return 404 for non-existent todo', async () => {
      const res = await request(app).get('/todos/999');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Todo not found');
    });
  });

  describe('POST /todos', () => {
    it('should create a new todo', async () => {
      const res = await request(app).post('/todos').send({ title: 'New Todo' });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New Todo');
      expect(res.body.completed).toBe(false);
      expect(res.body.id).toBeDefined();
      expect(res.body.createdAt).toBeDefined();
    });

    it('should create a todo with completed status', async () => {
      const res = await request(app).post('/todos').send({ title: 'Done', completed: true });
      expect(res.status).toBe(201);
      expect(res.body.completed).toBe(true);
    });

    it('should return 400 if title is missing', async () => {
      const res = await request(app).post('/todos').send({});
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Title is required');
    });
  });

  describe('PUT /todos/:id', () => {
    it('should update a todo title', async () => {
      const createRes = await request(app).post('/todos').send({ title: 'Original' });
      const id = createRes.body.id;

      const res = await request(app).put(`/todos/${id}`).send({ title: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated');
      expect(res.body.updatedAt).toBeDefined();
    });

    it('should update a todo completed status', async () => {
      const createRes = await request(app).post('/todos').send({ title: 'Test' });
      const id = createRes.body.id;

      const res = await request(app).put(`/todos/${id}`).send({ completed: true });
      expect(res.status).toBe(200);
      expect(res.body.completed).toBe(true);
    });

    it('should return 404 for non-existent todo', async () => {
      const res = await request(app).put('/todos/999').send({ title: 'Test' });
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Todo not found');
    });
  });

  describe('DELETE /todos/:id', () => {
    it('should delete a todo', async () => {
      const createRes = await request(app).post('/todos').send({ title: 'To Delete' });
      const id = createRes.body.id;

      const res = await request(app).delete(`/todos/${id}`);
      expect(res.status).toBe(204);

      const getRes = await request(app).get(`/todos/${id}`);
      expect(getRes.status).toBe(404);
    });

    it('should return 404 for non-existent todo', async () => {
      const res = await request(app).delete('/todos/999');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Todo not found');
    });
  });
});
