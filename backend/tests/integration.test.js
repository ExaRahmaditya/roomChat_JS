const request = require('supertest');
const { io: ioClient } = require('socket.io-client');
const prisma = require('../src/utils/prisma');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../src/utils/jwtHelper');

// Import the server (will NOT auto-listen because NODE_ENV=test)
const server = require('../src/app');

const TEST_PORT = 5010;
let httpServer;
let testUser1, testUser2, token1, token2;
let testRoom;

// ============================================================
// SETUP & TEARDOWN
// ============================================================
beforeAll(async () => {
  httpServer = server.listen(TEST_PORT);

  // Clean up test data
  await prisma.message.deleteMany({});
  await prisma.roomMember.deleteMany({});
  await prisma.room.deleteMany({});
  await prisma.user.deleteMany({});
});

afterAll(async () => {
  // Clean up
  await prisma.message.deleteMany({});
  await prisma.roomMember.deleteMany({});
  await prisma.room.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.$disconnect();

  await new Promise((resolve) => {
    httpServer.close(resolve);
  });
});

const BASE = `http://localhost:${TEST_PORT}`;

// ============================================================
// TEST SUITE 1: AUTH — Register
// ============================================================
describe('AUTH — Register', () => {
  test('T1.1 — Register berhasil dengan data valid', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: 'testuser1', email: 'test1@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Registrasi berhasil');
    expect(res.body.user).toBeDefined();
    expect(res.body.user.username).toBe('testuser1');
    expect(res.body.user.email).toBe('test1@example.com');
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined(); // Password TIDAK boleh dikembalikan

    token1 = res.body.token;
    testUser1 = res.body.user;
  });

  test('T1.2 — Register user kedua berhasil', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: 'testuser2', email: 'test2@example.com', password: 'password456' });

    expect(res.status).toBe(201);
    token2 = res.body.token;
    testUser2 = res.body.user;
  });

  test('T1.3 — Register GAGAL jika email sudah ada', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: 'uniqueuser', email: 'test1@example.com', password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('sudah digunakan');
  });

  test('T1.4 — Register GAGAL jika username sudah ada', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: 'testuser1', email: 'unique@example.com', password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('sudah digunakan');
  });

  test('T1.5 — Register GAGAL jika field kosong', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: '', email: '', password: '' });

    expect(res.status).toBe(400);
  });

  test('T1.6 — Register GAGAL jika field tidak lengkap', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({ username: 'onlythis' });

    expect(res.status).toBe(400);
  });
});

// ============================================================
// TEST SUITE 2: AUTH — Login
// ============================================================
describe('AUTH — Login', () => {
  test('T2.1 — Login berhasil dengan kredensial valid', async () => {
    const res = await request(server)
      .post('/api/auth/login')
      .send({ email: 'test1@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Login berhasil');
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe('testuser1');
    expect(res.body.user.password).toBeUndefined();

    token1 = res.body.token; // Update token
  });

  test('T2.2 — Login GAGAL jika email salah', async () => {
    const res = await request(server)
      .post('/api/auth/login')
      .send({ email: 'wrong@example.com', password: 'password123' });

    expect(res.status).toBe(401);
    expect(res.body.error).toContain('salah');
  });

  test('T2.3 — Login GAGAL jika password salah', async () => {
    const res = await request(server)
      .post('/api/auth/login')
      .send({ email: 'test1@example.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body.error).toContain('salah');
  });

  test('T2.4 — Login GAGAL jika field kosong', async () => {
    const res = await request(server)
      .post('/api/auth/login')
      .send({ email: '', password: '' });

    expect(res.status).toBe(400);
  });
});

// ============================================================
// TEST SUITE 3: AUTH — Me (Session Check)
// ============================================================
describe('AUTH — Me (Session)', () => {
  test('T3.1 — GET /me berhasil dengan token valid', async () => {
    const res = await request(server)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.username).toBe('testuser1');
    expect(res.body.email).toBe('test1@example.com');
    expect(res.body.password).toBeUndefined();
  });

  test('T3.2 — GET /me GAGAL tanpa token', async () => {
    const res = await request(server)
      .get('/api/auth/me');

    expect(res.status).toBe(401);
  });

  test('T3.3 — GET /me GAGAL dengan token palsu', async () => {
    const res = await request(server)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer fake-token-12345');

    expect(res.status).toBe(401);
  });
});

// ============================================================
// TEST SUITE 4: User Profile
// ============================================================
describe('USER — Profile', () => {
  test('T4.1 — Update profil berhasil', async () => {
    const res = await request(server)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token1}`)
      .send({ username: 'testuser1_updated' });

    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('testuser1_updated');
  });

  test('T4.2 — Update profil GAGAL jika username dipakai user lain', async () => {
    const res = await request(server)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token1}`)
      .send({ username: 'testuser2' });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('sudah digunakan');
  });

  test('T4.3 — Update profil GAGAL jika username kosong', async () => {
    const res = await request(server)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token1}`)
      .send({ username: '' });

    expect(res.status).toBe(400);
  });

  test('T4.4 — GET /users/online hanya user yang sedang online', async () => {
    const res = await request(server)
      .get('/api/users/online')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.users)).toBe(true);
  });

  // Kembalikan username agar tes selanjutnya konsisten
  afterAll(async () => {
    await request(server)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token1}`)
      .send({ username: 'testuser1' });
  });
});

// ============================================================
// TEST SUITE 5: ROOMS — CRUD
// ============================================================
describe('ROOMS — CRUD', () => {
  test('T5.1 — Buat room berhasil', async () => {
    const res = await request(server)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${token1}`)
      .send({ name: 'Test Room Alpha', description: 'A test room' });

    expect(res.status).toBe(201);
    expect(res.body.room.name).toBe('Test Room Alpha');
    testRoom = res.body.room;
  });

  test('T5.2 — Buat room GAGAL jika nama duplikat', async () => {
    const res = await request(server)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${token1}`)
      .send({ name: 'Test Room Alpha' });

    expect(res.status).toBe(409);
  });

  test('T5.3 — Buat room GAGAL jika nama kosong', async () => {
    const res = await request(server)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${token1}`)
      .send({ name: '' });

    expect(res.status).toBe(400);
  });

  test('T5.4 — GET semua rooms', async () => {
    const res = await request(server)
      .get('/api/rooms')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.rooms)).toBe(true);
    expect(res.body.rooms.length).toBeGreaterThanOrEqual(1);
    expect(res.body.rooms[0].memberCount).toBeDefined();
  });

  test('T5.5 — GET room detail berhasil', async () => {
    const res = await request(server)
      .get(`/api/rooms/${testRoom.id}`)
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Test Room Alpha');
    expect(Array.isArray(res.body.members)).toBe(true);
  });

  test('T5.6 — GET room detail GAGAL jika ID tidak ada', async () => {
    const res = await request(server)
      .get('/api/rooms/99999')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(404);
  });

  test('T5.7 — GET room detail GAGAL jika ID bukan angka', async () => {
    const res = await request(server)
      .get('/api/rooms/abc')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(400);
  });
});

// ============================================================
// TEST SUITE 6: ROOMS — Join & Leave
// ============================================================
describe('ROOMS — Join & Leave', () => {
  test('T6.1 — Join room GAGAL jika sudah member (creator auto-join)', async () => {
    const res = await request(server)
      .post(`/api/rooms/${testRoom.id}/join`)
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('sudah bergabung');
  });

  test('T6.2 — User2 join room berhasil', async () => {
    const res = await request(server)
      .post(`/api/rooms/${testRoom.id}/join`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toContain('Berhasil bergabung');
  });

  test('T6.3 — User2 join lagi GAGAL (sudah member)', async () => {
    const res = await request(server)
      .post(`/api/rooms/${testRoom.id}/join`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.status).toBe(400);
  });

  test('T6.4 — Join room ID tidak ada — 404', async () => {
    const res = await request(server)
      .post('/api/rooms/99999/join')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(404);
  });

  test('T6.5 — User2 leave room berhasil', async () => {
    const res = await request(server)
      .delete(`/api/rooms/${testRoom.id}/leave`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toContain('Berhasil keluar');
  });

  test('T6.6 — User2 leave lagi GAGAL (bukan member)', async () => {
    const res = await request(server)
      .delete(`/api/rooms/${testRoom.id}/leave`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('belum bergabung');
  });
});

// ============================================================
// TEST SUITE 7: Messages
// ============================================================
describe('MESSAGES — History', () => {
  test('T7.1 — GET messages berhasil (user1 adalah member)', async () => {
    const res = await request(server)
      .get(`/api/rooms/${testRoom.id}/messages`)
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.messages)).toBe(true);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination.page).toBe(1);
  });

  test('T7.2 — GET messages GAGAL untuk non-member (user2 sudah leave)', async () => {
    const res = await request(server)
      .get(`/api/rooms/${testRoom.id}/messages`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.status).toBe(403);
  });

  test('T7.3 — GET messages GAGAL jika room tidak ada', async () => {
    // user2 bergabung kembali agar bisa test lain
    const res = await request(server)
      .get('/api/rooms/99999/messages')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(404);
  });

  test('T7.4 — GET messages support pagination query', async () => {
    const res = await request(server)
      .get(`/api/rooms/${testRoom.id}/messages?page=1&limit=5`)
      .set('Authorization', `Bearer ${token1}`);

    expect(res.status).toBe(200);
    expect(res.body.pagination.limit).toBe(5);
  });
});

// ============================================================
// TEST SUITE 8: Middleware — Protected Routes
// ============================================================
describe('MIDDLEWARE — Protected Routes', () => {
  test('T8.1 — POST /rooms tanpa token → 401', async () => {
    const res = await request(server)
      .post('/api/rooms')
      .send({ name: 'Unauthorized Room' });

    expect(res.status).toBe(401);
  });

  test('T8.2 — GET /users/online tanpa token → 401', async () => {
    const res = await request(server)
      .get('/api/users/online');

    expect(res.status).toBe(401);
  });

  test('T8.3 — PUT /users/me tanpa token → 401', async () => {
    const res = await request(server)
      .put('/api/users/me')
      .send({ username: 'hacker' });

    expect(res.status).toBe(401);
  });

  test('T8.4 — Token dengan user ID yang tidak ada → 401', async () => {
    const fakeToken = generateToken(99999);
    const res = await request(server)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${fakeToken}`);

    expect(res.status).toBe(401);
  });
});

// ============================================================
// TEST SUITE 9: WebSocket (Socket.IO)
// ============================================================
describe('WEBSOCKET — Socket.IO Integration', () => {
  let client1, client2;

  beforeAll(async () => {
    // user2 harus join room dulu via REST
    await request(server)
      .post(`/api/rooms/${testRoom.id}/join`)
      .set('Authorization', `Bearer ${token2}`);
  });

  afterAll((done) => {
    if (client1) client1.disconnect();
    if (client2) client2.disconnect();
    setTimeout(done, 500);
  });

  test('T9.1 — Koneksi socket BERHASIL dengan token valid', (done) => {
    client1 = ioClient(BASE, { auth: { token: token1 }, transports: ['websocket'] });
    client1.on('connect', () => {
      expect(client1.connected).toBe(true);
      done();
    });
    client1.on('connect_error', (err) => done(err));
  });

  test('T9.2 — Koneksi socket kedua BERHASIL', (done) => {
    client2 = ioClient(BASE, { auth: { token: token2 }, transports: ['websocket'] });
    client2.on('connect', () => {
      expect(client2.connected).toBe(true);
      done();
    });
    client2.on('connect_error', (err) => done(err));
  });

  test('T9.3 — Koneksi socket GAGAL tanpa token', (done) => {
    const badClient = ioClient(BASE, { auth: {}, transports: ['websocket'] });
    badClient.on('connect_error', (err) => {
      expect(err.message).toContain('Authentication');
      badClient.disconnect();
      done();
    });
    badClient.on('connect', () => {
      badClient.disconnect();
      done(new Error('Should not have connected'));
    });
  });

  test('T9.4 — Join room dan terima online_users', (done) => {
    client1.on('online_users', (data) => {
      expect(data.users).toBeDefined();
      expect(data.users.length).toBeGreaterThanOrEqual(1);
      client1.off('online_users');
      done();
    });
    client1.emit('join_room', { roomId: testRoom.id });
  });

  test('T9.5 — User2 join room, user1 terima user_joined', (done) => {
    client1.on('user_joined', (data) => {
      expect(data.user).toBeDefined();
      expect(data.user.username).toBe('testuser2');
      client1.off('user_joined');
      done();
    });
    client2.emit('join_room', { roomId: testRoom.id });
  });

  test('T9.6 — Send message dan receive oleh client lain', (done) => {
    client2.on('receive_message', (data) => {
      expect(data.content).toBe('Hello dari unit test!');
      expect(data.user.username).toBe('testuser1');
      expect(data.roomId).toBe(testRoom.id);
      expect(data.id).toBeDefined();     // pesan tersimpan di DB
      expect(data.createdAt).toBeDefined();
      client2.off('receive_message');
      done();
    });
    client1.emit('send_message', { roomId: testRoom.id, content: 'Hello dari unit test!' });
  });

  test('T9.7 — Pesan tersimpan di database (persistensi)', async () => {
    const messages = await prisma.message.findMany({
      where: { roomId: testRoom.id }
    });
    expect(messages.length).toBeGreaterThanOrEqual(1);
    expect(messages.some(m => m.content === 'Hello dari unit test!')).toBe(true);
  });

  test('T9.8 — Typing indicator diterima oleh client lain', (done) => {
    client2.on('user_typing', (data) => {
      expect(data.user.username).toBe('testuser1');
      client2.off('user_typing');
      done();
    });
    client1.emit('typing_start', { roomId: testRoom.id });
  });

  test('T9.9 — Stop typing indicator diterima oleh client lain', (done) => {
    client2.on('user_stop_typing', (data) => {
      expect(data.user.username).toBe('testuser1');
      client2.off('user_stop_typing');
      done();
    });
    client1.emit('typing_stop', { roomId: testRoom.id });
  });

  test('T9.10 — Leave room, user lain terima user_left', (done) => {
    client2.on('user_left', (data) => {
      expect(data.user.username).toBe('testuser1');
      client2.off('user_left');
      done();
    });
    client1.emit('leave_room', { roomId: testRoom.id });
  });
});

// ============================================================
// TEST SUITE 10: Edge Cases & Error Handling
// ============================================================
describe('EDGE CASES — Error Handling', () => {
  test('T10.1 — GET / (root) mengembalikan welcome message', async () => {
    const res = await request(server).get('/');
    expect(res.status).toBe(200);
    expect(res.body.message).toContain('WES Chat');
  });

  test('T10.2 — Route yang tidak ada → 404 (atau fallthrough)', async () => {
    const res = await request(server).get('/api/nonexistent');
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  test('T10.3 — POST /auth/register tanpa body → 400', async () => {
    const res = await request(server)
      .post('/api/auth/register')
      .send({});
    expect(res.status).toBe(400);
  });
});
