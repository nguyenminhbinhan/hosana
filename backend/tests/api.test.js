import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hosana-api-test-'));
const tempDbPath = path.join(tempDir, 'test-db.json');

const testPassword = 'HosanaTestPassword!2026';
const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(testPassword, salt, 64).toString('hex');

process.env.NODE_ENV = 'test';
process.env.ADMIN_USERNAME = 'admin';
process.env.ADMIN_PASSWORD_HASH = `scrypt$${salt}$${hash}`;
process.env.JWT_SECRET = 'test_jwt_secret_hosana_2026';
process.env.DATA_FILE_PATH = tempDbPath;
process.env.DATABASE_URL = '';
process.env.DB_HOST = '';

const { app } = await import('../src/app.js');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await fs.rm(tempDir, { recursive: true, force: true });
});

async function request(pathname, options = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, options);
  const body = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, body };
}

test('GET /api/health returns healthy status', async () => {
  const res = await request('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'healthy');
});

test('GET /api/content seeds database and excludes bookings', async () => {
  const res = await request('/api/content');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.data.home.headline, 'HOSANA STUDIO');
  assert.equal(res.body.data.band.members.length, 6);
  assert.equal(res.body.data.instruments.length, 7);
  assert.equal(res.body.data.shows.length, 4);
  assert.equal(res.body.data.audio.length, 3);
  assert.equal('bookings' in res.body.data, false);
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  const checks = [
    request('/api/auth/me'),
    request('/api/content/export'),
    request('/api/bookings'),
    request('/api/media/list'),
    request('/api/media/sign', { method: 'POST' }),
  ];

  const results = await Promise.all(checks);
  for (const res of results) {
    assert.equal(res.status, 401);
    assert.equal(res.body.ok, false);
  }
});

test('Auth login, /me, CMS CRUD, bookings, sanitization, and export/import flow', async () => {
  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'wrong-password' }),
  });
  assert.equal(badLogin.status, 401);

  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: testPassword }),
  });
  assert.equal(loginRes.status, 200);
  assert.equal(loginRes.body.ok, true);
  assert.equal(loginRes.body.user.username, 'admin');
  assert.ok(loginRes.body.token);

  const setCookie = loginRes.headers.get('set-cookie') || '';
  assert.match(setCookie, /hosana_token=/);
  assert.match(setCookie, /HttpOnly/i);
  const cookieHeader = setCookie.split(';')[0];

  const meRes = await request('/api/auth/me', {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.username, 'admin');

  // Create + Update + Delete member using Bearer token
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${loginRes.body.token}`,
  };

  const createdMember = await request('/api/content/band/members', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      name: 'Nguyễn Văn An <script>alert(1)</script>',
      role: 'Violinist',
      bio: 'Nghệ sĩ vĩ cầm khách mời.',
      avatarUrl: 'https://example.com/avatar.jpg',
    }),
  });
  assert.equal(createdMember.status, 201);
  assert.equal(createdMember.body.data.name, 'Nguyễn Văn An');
  const memberId = createdMember.body.data.id;

  const updatedMember = await request(`/api/content/band/members/${memberId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      name: 'Nguyễn Văn An',
      role: 'Solo Violinist',
      bio: 'Cập nhật hồ sơ.',
      avatarUrl: '',
    }),
  });
  assert.equal(updatedMember.status, 200);
  assert.equal(updatedMember.body.data.role, 'Solo Violinist');

  const deletedMember = await request(`/api/content/band/members/${memberId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(deletedMember.status, 200);

  // Public booking submission + Admin management
  const bookingRes = await request('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Trần Minh Thư',
      email: 'minhthu@example.com',
      phone: '0901234567',
      eventType: 'Acoustic Wedding Night',
      message: 'Muốn đặt ban nhạc biểu diễn vào tháng 12 tại Quận 1.',
    }),
  });
  assert.equal(bookingRes.status, 201);
  assert.equal(bookingRes.body.data.status, 'new');
  const bookingId = bookingRes.body.data.id;

  const listBookingsRes = await request('/api/bookings', {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(listBookingsRes.status, 200);
  assert.equal(listBookingsRes.body.data.length, 1);

  const patchBookingRes = await request(`/api/bookings/${bookingId}`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({ status: 'confirmed', adminNote: 'Đã xác nhận lịch.' }),
  });
  assert.equal(patchBookingRes.status, 200);
  assert.equal(patchBookingRes.body.data.status, 'confirmed');

  const delBookingRes = await request(`/api/bookings/${bookingId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delBookingRes.status, 200);

  // Export & Import round-trip
  const exportRes = await request('/api/content/export', {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(exportRes.status, 200);
  assert.ok(exportRes.body.data.home);

  const importRes = await request('/api/content/import', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(exportRes.body),
  });
  assert.equal(importRes.status, 200);
  assert.equal(importRes.body.data.home.headline, 'HOSANA STUDIO');

  // Cloudinary sign does not expose apiSecret
  const signRes = await request('/api/media/sign', {
    method: 'POST',
    headers: authHeaders,
  });
  assert.equal(signRes.status, 200);
  assert.equal(signRes.body.data.folder, 'hosana');
  assert.equal('apiSecret' in signRes.body.data, false);
});

test('All write endpoints enforce requireAuth and reject invalid JWTs with 401', async () => {
  const unauthWrites = [
    request('/api/content/home', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/band/story', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/band/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/band/members/mem-1', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/band/members/mem-1', { method: 'DELETE' }),
    request('/api/content/instruments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/instruments/inst-1', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/instruments/inst-1', { method: 'DELETE' }),
    request('/api/content/shows', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/shows/show-1', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/shows/show-1', { method: 'DELETE' }),
    request('/api/content/audio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/audio/audio-1', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/audio/audio-1', { method: 'DELETE' }),
    request('/api/content/contact', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/content/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/media/upload', { method: 'POST' }),
    request('/api/bookings/bkg-1', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{}' }),
    request('/api/bookings/bkg-1', { method: 'DELETE' }),
  ];

  const results = await Promise.all(unauthWrites);
  for (const res of results) {
    assert.equal(res.status, 401);
    assert.equal(res.body.ok, false);
  }

  // Malformed and alg=none JWTs
  const algNoneToken = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from('{"username":"admin","role":"admin"}').toString('base64url')}.`;
  for (const badToken of ['not.a.jwt', algNoneToken]) {
    const res = await request('/api/auth/me', {
      headers: { Authorization: `Bearer ${badToken}` },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.ok, false);
  }
});

test('URL safety, nested XSS sanitization, and upload validation', async () => {
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: testPassword }),
  });
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${loginRes.body.token}`,
  };

  // Unsafe URLs must be rejected
  const unsafeUrls = [
    'javascript:alert(1)',
    'javajavascript:script:alert(1)',
    'vbscript:msgbox(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.com/payload.jpg',
    '/\\evil.com/payload.jpg',
    'ht\ttp://example.com/a.jpg',
  ];

  for (const badUrl of unsafeUrls) {
    const memberRes = await request('/api/content/band/members', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'Test Member',
        role: 'Tester',
        avatarUrl: badUrl,
      }),
    });
    assert.equal(memberRes.status, 400, `Expected 400 for avatarUrl: ${badUrl}`);

    const contactRes = await request('/api/content/contact', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        email: 'booking@hosanastudio.vn',
        phone: '+84 909 482 716',
        address: 'Q3, HCMC',
        socials: { youtube: badUrl },
      }),
    });
    assert.equal(contactRes.status, 400, `Expected 400 for social URL: ${badUrl}`);
  }

  // Nested script tag sanitization
  const xssMember = await request('/api/content/band/members', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      name: 'Nghệ sĩ <scr<script>ipt>alert(1)</script>',
      role: 'Guitarist',
      avatarUrl: '/logo.jpg',
    }),
  });
  assert.equal(xssMember.status, 201);
  assert.equal(xssMember.body.data.name.toLowerCase().includes('<script'), false);
  await request(`/api/content/band/members/${xssMember.body.data.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
  });

  // Import endpoint rejects unsafe URLs
  const exportRes = await request('/api/content/export', {
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
  });
  const poisonedImport = structuredClone(exportRes.body);
  poisonedImport.data.contact.socials.youtube = '//evil.example.com/phish';
  const importRes = await request('/api/content/import', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(poisonedImport),
  });
  assert.equal(importRes.status, 400);

  // Upload validation: reject spoofed PNG magic bytes
  const spoofForm = new FormData();
  spoofForm.append(
    'file',
    new Blob(['<html><script>alert(1)</script></html>'], { type: 'image/png' }),
    'fake.png'
  );
  const spoofUpload = await request('/api/media/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
    body: spoofForm,
  });
  assert.equal(spoofUpload.status, 400);

  // Upload validation: reject non-image MIME
  const textForm = new FormData();
  textForm.append('file', new Blob(['hello'], { type: 'text/plain' }), 'hello.txt');
  const textUpload = await request('/api/media/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
    body: textForm,
  });
  assert.equal(textUpload.status, 400);

  // Upload validation: reject >5MB file
  const oversizedBuf = Buffer.alloc(5 * 1024 * 1024 + 1024);
  // Add PNG header so only size triggers
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(oversizedBuf, 0);
  const bigForm = new FormData();
  bigForm.append('file', new Blob([oversizedBuf], { type: 'image/png' }), 'big.png');
  const bigUpload = await request('/api/media/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
    body: bigForm,
  });
  assert.equal(bigUpload.status, 400);
});

test('Admin account CRUD requires auth, enforces currentPassword on update, and preserves export hygiene', async () => {
  // Unauthenticated admin management must return 401
  const unauthChecks = await Promise.all([
    request('/api/auth/admins'),
    request('/api/auth/admins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'hacker', password: 'Password123!' }),
    }),
    request('/api/auth/admins/adm-1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'hacker', currentPassword: 'wrong' }),
    }),
    request('/api/auth/admins/adm-1', { method: 'DELETE' }),
  ]);
  for (const res of unauthChecks) {
    assert.equal(res.status, 401);
  }

  // Login as primary admin
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: testPassword }),
  });
  assert.equal(loginRes.status, 200);
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${loginRes.body.token}`,
  };

  // List admins must omit passwordHash
  const listRes = await request('/api/auth/admins', { headers: authHeaders });
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.data.length, 1);
  assert.equal('passwordHash' in listRes.body.data[0], false);

  // Export must also omit admins / passwordHash
  const exportRes = await request('/api/content/export', { headers: authHeaders });
  assert.equal(exportRes.status, 200);
  assert.equal('admins' in exportRes.body.data, false);

  // Create second admin
  const secondPass = 'ManagerSecret!2026';
  const createRes = await request('/api/auth/admins', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      username: 'hosana.manager',
      displayName: 'Quản lý Sân khấu',
      password: secondPass,
    }),
  });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.username, 'hosana.manager');
  const secondId = createRes.body.data.id;

  // New admin can log in
  const loginSecond = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'hosana.manager', password: secondPass }),
  });
  assert.equal(loginSecond.status, 200);

  // Updating admin with wrong currentPassword fails 401
  const badUpdate = await request(`/api/auth/admins/${secondId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      username: 'hosana.director',
      displayName: 'Giám đốc',
      newPassword: 'UpdatedSecret!2026',
      currentPassword: 'WrongCurrentPassword!',
    }),
  });
  assert.equal(badUpdate.status, 401);

  // Updating admin with valid currentPassword succeeds
  const updatedPass = 'UpdatedSecret!2026';
  const goodUpdate = await request(`/api/auth/admins/${secondId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      username: 'hosana.director',
      displayName: 'Giám đốc',
      newPassword: updatedPass,
      currentPassword: testPassword,
    }),
  });
  assert.equal(goodUpdate.status, 200);
  assert.equal(goodUpdate.body.data.username, 'hosana.director');

  // Login works with updated credentials and fails with old ones
  const oldLoginFail = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'hosana.manager', password: secondPass }),
  });
  assert.equal(oldLoginFail.status, 401);

  const newLoginOk = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'hosana.director', password: updatedPass }),
  });
  assert.equal(newLoginOk.status, 200);

  // Cannot self-delete, can delete other admin, cannot delete last admin
  const primaryId = listRes.body.data[0].id;
  const selfDel = await request(`/api/auth/admins/${primaryId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(selfDel.status, 400);

  const delSecond = await request(`/api/auth/admins/${secondId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delSecond.status, 200);
});
