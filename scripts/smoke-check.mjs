import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4000';
const ADMIN_EMAIL = process.env.CLAUSE_ADMIN_EMAIL || 'admin@clausemotors.local';
const ADMIN_PASSWORD = process.env.CLAUSE_ADMIN_PASSWORD || 'ClauseAdmin@2026';

async function run() {
  // 1. Health
  const health = await fetch(`${BASE}/api/health`).then((r) => r.json());
  assert.equal(health.ok, true, 'Health check failed');

  // 2. Public bootstrap: 6 exact launch models, no BL 642 YAARI, no internalNotes
  const boot = await fetch(`${BASE}/api/bootstrap`).then((r) => r.json());
  assert.equal(boot.models.length, 6, `Expected 6 published models, got ${boot.models.length}`);
  assert.deepEqual(
    boot.models.map((m) => m.code),
    ['ASI016', 'TAI989', 'AML991', 'TOU009', 'TAN012', 'TSK009'],
    'Launch model order mismatch'
  );
  assert.equal(
    boot.models.every((m) => m.internalNotes === ''),
    true,
    'Internal notes leaked publicly'
  );

  // 3. Protected admin & hold media blocked when unauthenticated
  const unauthAdmin = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(unauthAdmin.status, 401, 'Admin overview must require auth');
  const unauthHoldImg = await fetch(`${BASE}/media/hold/hold-bl642-yaari/front.webp`);
  assert.equal(unauthHoldImg.status, 401, 'Hold media must require auth while unpublished');

  // 4. Sign in
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  assert.equal(loginRes.status, 200, 'Admin login failed');
  const cookie = loginRes.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie, 'Session cookie missing');

  // 5. Admin overview sees hold item & hold media
  const overview = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: cookie },
  }).then((r) => r.json());
  assert.equal(overview.models.length, 7, 'Admin should see 6 published + 1 hold model');
  assert.equal(overview.stats.hold, 1, 'Expected 1 hold model');
  const authHoldImg = await fetch(`${BASE}/media/hold/hold-bl642-yaari/front.webp`, {
    headers: { Cookie: cookie },
  });
  assert.equal(authHoldImg.status, 200, 'Admin should be able to preview hold media');

  // 6. Validation rejects priceMax < priceMin
  const asi = overview.models.find((m) => m.code === 'ASI016');
  const badRes = await fetch(`${BASE}/api/admin/models/${asi.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ ...asi, priceMin: 200000, priceMax: 150000 }),
  });
  assert.equal(badRes.status, 400, 'Server must reject priceMax < priceMin');

  // 7. Live sync update + restore
  const origMax = asi.priceMax;
  const updRes = await fetch(`${BASE}/api/admin/models/${asi.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ ...asi, priceMax: 158000 }),
  });
  assert.equal(updRes.status, 200, 'Model update failed');

  const bootAfter = await fetch(`${BASE}/api/bootstrap`).then((r) => r.json());
  const asiAfter = bootAfter.models.find((m) => m.code === 'ASI016');
  assert.equal(asiAfter.priceMax, 158000, 'Updated price did not sync to public bootstrap');

  // Restore original value cleanly
  const restoreRes = await fetch(`${BASE}/api/admin/models/${asi.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ ...asi, priceMax: origMax }),
  });
  assert.equal(restoreRes.status, 200, 'Model restore failed');

  // 7b. Asset library upload + delete, and in-use delete protection
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  const uploadFd = new FormData();
  uploadFd.append('image', new Blob([png], { type: 'image/png' }), 'smoke-test.png');
  const uploadRes = await fetch(`${BASE}/api/admin/upload`, {
    method: 'POST',
    headers: { Cookie: cookie },
    body: uploadFd,
  });
  assert.equal(uploadRes.status, 201, 'Smoke image upload failed');
  const uploaded = await uploadRes.json();
  const delRes = await fetch(`${BASE}/api/admin/media`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ url: uploaded.url }),
  });
  assert.equal(delRes.status, 200, 'Uploaded image delete failed');
  const goneImg = await fetch(`${BASE}${uploaded.url}`);
  assert.equal(goneImg.status, 404, 'Deleted image file still served');

  const usedImgUrl = asi.images[0].url;
  const usedDelRes = await fetch(`${BASE}/api/admin/media`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ url: usedImgUrl }),
  });
  assert.equal(usedDelRes.status, 409, 'In-use image delete must be rejected');

  // 8. Logout
  const logoutRes = await fetch(`${BASE}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: cookie },
  });
  assert.equal(logoutRes.status, 200, 'Logout failed');

  // 9. SPA HTML route returns 200
  const html = await fetch(`${BASE}/models`).then((r) => r.text());
  assert.ok(html.includes('CLAUSE Electric Rickshaw'), 'SPA fallback failed');

  console.log('ALL SMOKE CHECKS PASSED');
}

run().catch((err) => {
  console.error('SMOKE CHECK FAILED:', err);
  process.exit(1);
});
