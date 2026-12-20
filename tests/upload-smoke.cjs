// Exercise the route without sending files or credentials to a real Supabase project.
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { NextRequest } = require('next/server');
const login = require('../src/app/api/admin/login/route.ts');
const upload = require('../src/app/api/admin/upload/route.ts');
const password = randomBytes(32).toString('hex');
process.env.ADMIN_PASSWORD = password;
process.env.SUPABASE_URL = '  https://storage.example.test///  ';
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://unused.example.test';
process.env.SUPABASE_SERVICE_ROLE_KEY = '  test-only-service-key  ';
let bucketIsPublic = true;
let bucketIsConstrained = true;
let storageWrites = 0;
const writtenImages = [];
let failAt = "";
const originalError = console.error;
const errors = [];
console.error = (...args) => errors.push(args);
const originalFetch = global.fetch;
global.fetch = async (url, options) => {
  assert.ok(String(url).startsWith('https://storage.example.test/storage/v1/'));
  assert.equal(options.headers.Authorization, 'Bearer test-only-service-key');
  if (failAt === 'network') throw new Error('Storage network unavailable for test-only-service-key', { cause: new Error('sensitive test-only-service-key') });
  const step = String(url).includes('/bucket/') ? 'bucket' : String(url).includes('/object/upload/sign/') ? 'sign' : 'upload';
  if (failAt === step) return Response.json({ message: 'Storage unavailable for test-only-service-key', error: 'upstream_failure' }, { status: 503 });
  if (String(url).includes('/bucket/')) return Response.json({ public: bucketIsPublic, file_size_limit: bucketIsConstrained ? 5 * 1024 * 1024 : null, allowed_mime_types: bucketIsConstrained ? ['image/png', 'image/jpeg', 'image/webp'] : null });
  if (String(url).includes('/object/upload/sign/')) return Response.json({ url: String(url).replace('https://storage.example.test/storage/v1', '') + '?token=test-signature' });
  assert.equal(options.method, 'POST');
  writtenImages.push({ url: String(url), mime: options.headers['content-type'] });
  storageWrites++;
  return Response.json({ Key: 'portfolio-mockups/test' });
};
const png = new Uint8Array([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0,0,0,0]);
function req(file, cookie, origin = 'https://example.test') {
  const body = new FormData();
  if (file) body.append('file', file);
  return new NextRequest('https://example.test/api/admin/upload', { method: 'POST', headers: { host: 'example.test', origin, ...(cookie ? { cookie } : {}) }, body });
}
(async () => {
  const good = new File([png], 'picture.png', { type: 'image/png' });
  assert.equal((await upload.POST(req(good))).status, 401);
  const loginResponse = await login.POST(new NextRequest('https://example.test/api/admin/login', { method: 'POST', headers: { host: 'example.test', origin: 'https://example.test', 'content-type': 'application/json' }, body: JSON.stringify({ password }) }));
  const cookie = loginResponse.headers.get('set-cookie').split(';')[0];
  assert.equal((await upload.POST(req(good, cookie, 'https://attacker.test'))).status, 403);
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const missingKey = await upload.POST(req(good, cookie));
  assert.equal(missingKey.status, 500);
  const missingKeyBody = await missingKey.json();
  assert.equal(missingKeyBody.projectHost, 'storage.example.test');
  assert.equal(missingKeyBody.bucket, 'portfolio-mockups');
  process.env.SUPABASE_SERVICE_ROLE_KEY = '  test-only-service-key  ';
  const invalidFile = await upload.POST(req(new File(['not an image'], 'fake.png', { type: 'image/png' }), cookie));
  assert.equal(invalidFile.status, 400);
  const invalidFileBody = await invalidFile.json();
  assert.equal(invalidFileBody.projectHost, 'storage.example.test');
  assert.equal(invalidFileBody.bucket, 'portfolio-mockups');
  assert.equal(invalidFileBody.error, 'Format invalide. Utilisez une image PNG, JPG ou WebP.');
  assert.equal(invalidFileBody.receivedType, 'image/png');
  assert.equal(invalidFileBody.fileName, 'fake.png');
  assert.equal((await upload.POST(req(new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' }), cookie))).status, 413);
  bucketIsPublic = false;
  assert.equal((await upload.POST(req(good, cookie))).status, 500);
  bucketIsPublic = true;
  const result = await upload.POST(req(good, cookie));
  assert.equal(result.status, 200);
  const { url } = await result.json();
  assert.match(url, /^https:\/\/storage\.example\.test\/storage\/v1\/object\/public\/portfolio-mockups\/[\w-]+\.png$/);
  assert.equal(storageWrites, 1);
  for (const step of ['bucket', 'upload', 'network']) {
    failAt = step;
    const failed = await upload.POST(req(good, cookie));
    assert.equal(failed.status, step === 'network' ? 500 : 502);
    const payload = await failed.json();
    assert.equal(payload.details, step === 'network' ? 'Storage network unavailable for [redacted]' : 'Storage unavailable for [redacted]');
    assert.equal(payload.projectHost, 'storage.example.test');
    assert.equal(payload.bucket, 'portfolio-mockups');
    assert.ok(!JSON.stringify(payload).includes('test-only-service-key'));
    if (step !== 'network') assert.equal(payload.status, 503);
    assert.equal(errors.at(-1)[0], 'Supabase upload error:');
    assert.equal(typeof errors.at(-1)[1], 'string');
    assert.ok(!JSON.stringify(errors.at(-1)).includes('test-only-service-key'));
    assert.ok(errors.at(-1)[1].includes('[redacted]'));
  }
  failAt = '';
  const largeMetadata = { size: 5 * 1024 * 1024, mime: 'image/png', header: Array.from(png) };
  const signRequest = (data) => new NextRequest('https://example.test/api/admin/upload', { method: 'POST', headers: { host: 'example.test', origin: 'https://example.test', cookie, 'content-type': 'application/json' }, body: JSON.stringify(data) });
  bucketIsConstrained = false;
  assert.equal((await upload.POST(signRequest(largeMetadata))).status, 500);
  bucketIsConstrained = true;
  assert.equal((await upload.POST(signRequest({ ...largeMetadata, size: 5 * 1024 * 1024 + 1 }))).status, 400);
  failAt = 'sign';
  const failedSign = await upload.POST(signRequest(largeMetadata));
  assert.equal(failedSign.status, 502);
  const signError = await failedSign.json();
  assert.equal(signError.status, 503);
  assert.equal(signError.projectHost, 'storage.example.test');
  assert.equal(signError.bucket, 'portfolio-mockups');
  failAt = '';
  const signed = await upload.POST(signRequest(largeMetadata));
  assert.equal(signed.status, 200);
  const signedResult = await signed.json();
  assert.match(signedResult.url, /^https:\/\/storage\.example\.test\/storage\/v1\/object\/public\/portfolio-mockups\/[\w-]+\.png$/);
  assert.ok(signedResult.uploadUrl.includes('/object/upload/sign/portfolio-mockups/'));
  assert.ok(!JSON.stringify(signedResult).includes('test-only-service-key'));
  assert.equal(storageWrites, 1);
  delete process.env.SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_URL = ' https://storage.example.test/// ';
  failAt = 'upload';
  const fallbackError = await upload.POST(req(good, cookie));
  assert.equal((await fallbackError.json()).projectHost, 'storage.example.test');
  failAt = '';
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'not a URL';
  const invalidUrl = await upload.POST(req(good, cookie));
  assert.equal(invalidUrl.status, 500);
  const invalidUrlBody = await invalidUrl.json();
  assert.equal(invalidUrlBody.projectHost, null);
  assert.equal(invalidUrlBody.bucket, 'portfolio-mockups');
  process.env.NEXT_PUBLIC_SUPABASE_URL = ' https://storage.example.test/// ';
  const fallbackResult = await upload.POST(req(good, cookie));
  assert.equal(fallbackResult.status, 200);
  assert.match((await fallbackResult.json()).url, /^https:\/\/storage\.example\.test\/storage\/v1\/object\/public\/portfolio-mockups\//);
  const formats = [
    { name: 'png', bytes: png, mime: 'image/png', extension: 'png' },
    { name: 'jpeg', bytes: new Uint8Array([0xff, 0xd8, 0xff, 0, 0, 0, 0, 0, 0, 0, 0, 0]), mime: 'image/jpeg', extension: 'jpg' },
    { name: 'webp', bytes: new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]), mime: 'image/webp', extension: 'webp' },
  ];
  const { detectImageType } = require('../src/lib/image-type.ts');
  for (const format of formats) {
    assert.deepEqual(detectImageType(format.bytes), { mime: format.mime, extension: format.extension });
    for (const declared of ['', 'application/octet-stream', 'image/incorrect', 'image/jpg', 'image/x-png']) {
      const mixed = new File([format.bytes], `mislabelled.${format.name}`, { type: declared });
      const response = await upload.POST(req(mixed, cookie));
      assert.equal(response.status, 200, `${format.name} must upload even with MIME ${declared || '(empty)'}`);
      assert.ok((await response.json()).url.endsWith(`.${format.extension}`));
      assert.equal(writtenImages.at(-1).mime, format.mime);
      assert.ok(writtenImages.at(-1).url.endsWith(`.${format.extension}`));
    }
    // For the signed direct-upload path, the signature determines the extension,
    // independently of the browser's reported MIME type.
    const signedFormat = await upload.POST(signRequest({ size: 5 * 1024 * 1024, mime: 'application/octet-stream', fileName: `mislabelled.${format.name}`, header: Array.from(format.bytes) }));
    assert.equal(signedFormat.status, 200);
    assert.ok((await signedFormat.json()).url.endsWith(`.${format.extension}`));
  }
  const malformedSignature = { size: 1024, mime: 'image/png', fileName: 'wrong.png', header: Array(12).fill(0) };
  const invalidSigned = await upload.POST(signRequest(malformedSignature));
  assert.equal(invalidSigned.status, 400);
  const invalidSignedBody = await invalidSigned.json();
  assert.equal(invalidSignedBody.error, 'Format invalide. Utilisez une image PNG, JPG ou WebP.');
  assert.equal(invalidSignedBody.receivedType, 'image/png');
  assert.equal(invalidSignedBody.fileName, 'wrong.png');
  assert.equal(detectImageType(new Uint8Array([0xd2, 0xc9, 0xc6, 0xc6, 0, 0, 0, 0, 0xd7, 0xc5, 0xc2, 0xd0])), null);
  console.log('Upload smoke tests passed (mocked Supabase Storage).');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => { global.fetch = originalFetch; console.error = originalError; });
