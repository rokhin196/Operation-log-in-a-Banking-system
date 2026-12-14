
const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'banking_log',
    password: '123',
    port: 5432
});

module.exports = pool;
