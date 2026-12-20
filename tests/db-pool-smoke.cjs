const assert = require('node:assert/strict');
const { getPool } = require('../src/db/index.ts');
// Pool creation is lazy: this dummy URL never opens a connection.
process.env.DATABASE_URL = 'postgresql://localhost:6543/portfolio_test';
const pool = getPool();
assert.equal(pool.options.max, 1, 'serverless pool must allow only one connection');
assert.equal(getPool(), pool, 'the same pool must be reused');
pool.end().then(() => console.log('Database pool configuration smoke test passed.')).catch(error => { console.error(error); process.exitCode = 1; });
