const pool = require('./db');

async function check() {
  try {
    const result = await pool.query(
      `SELECT current_database() AS db, inet_server_port() AS port, column_name
       FROM information_schema.columns
       WHERE table_name = 'users'`
    );
    console.table(result.rows);
  } catch (err) {
    console.log(err.message);
  }
  await pool.end();
}

check();