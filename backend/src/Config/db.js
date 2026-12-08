const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // Return DATE columns as strings (YYYY-MM-DD) instead of JS Date objects
    // to avoid UTC serialization shifting the calendar day in positive timezones.
    dateStrings: true
});

// Test database connection on startup (skipped in test mode)
if (process.env.NODE_ENV !== 'test') {
    (async () => {
        try {
            const connection = await pool.getConnection();
            console.log('MySQL connected successfully');
            connection.release();
        } catch (err) {
            console.error('MySQL connection failed:', err);
        }
    })();
}

module.exports = pool;