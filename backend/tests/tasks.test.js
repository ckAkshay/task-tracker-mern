const request = require('supertest');
const createApp = require('../app');

const app = createApp();

async function registerAndLogin() {
  const user = { name: 'Jane Doe', email: 'jane@example.com', password: 'secret123' };
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.token;
}

describe('Task API', () => {
  let token;

  beforeEach(async () => {
    token = await registerAndLogin();
  });

  test('rejects task access without a token', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  test('creates a task with valid data', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Write README', priority: 'high' });

    expect(res.status).toBe(201);
    expect(res.body.task.title).toBe('Write README');
    expect(res.body.task.status).toBe('pending');
  });

  test('rejects task creation without a title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ priority: 'high' });

    expect(res.status).toBe(400);
  });

  test('rejects task creation with an invalid priority', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Bad priority task', priority: 'urgent' });

    expect(res.status).toBe(400);
  });

  test('lists only the current user\'s tasks', async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task A' });

    const otherRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'other@example.com', password: 'secret123' });
    const otherToken = otherRes.body.token;
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Task B' });

    const res = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.tasks[0].title).toBe('Task A');
  });

  test('filters tasks by status', async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Pending task' });
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Done task' });

    await request(app)
      .patch(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });

    const res = await request(app)
      .get('/api/tasks?status=completed')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.tasks[0].title).toBe('Done task');
  });

  test('updates a task and sets completedAt when marked completed', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Finish assignment' });

    const res = await request(app)
      .patch(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });

    expect(res.status).toBe(200);
    expect(res.body.task.status).toBe('completed');
    expect(res.body.task.completedAt).not.toBeNull();
  });

  test('returns 404 when updating a task that does not belong to the user', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Private task' });

    const otherRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'other2@example.com', password: 'secret123' });
    const otherToken = otherRes.body.token;

    const res = await request(app)
      .patch(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ status: 'completed' });

    expect(res.status).toBe(404);
  });

  test('deletes a task', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Temporary task' });

    const res = await request(app)
      .delete(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const getRes = await request(app)
      .get(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(404);
  });

  test('returns task stats including completion rate', async () => {
    const t1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task 1' });
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task 2' });

    await request(app)
      .patch(`/api/tasks/${t1.body.task._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });

    const res = await request(app).get('/api/tasks/stats').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.completed).toBe(1);
    expect(res.body.completionRate).toBe(50);
  });
});
