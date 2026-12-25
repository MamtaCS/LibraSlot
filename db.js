require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5433,
  user: 'postgres',
  password: process.env.DB_PASSWORD,
  database: 'slot_booking',
});

module.exports = pool;