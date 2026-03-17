const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create a database connection
const dbPath = path.resolve(__dirname, 'invoice_db.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Could not connect to database', err);
    } else {
        console.log('Connected to SQLite database');
    }
});

// Helper to run queries with promises
const query = (text, params = []) => {
    return new Promise((resolve, reject) => {
        // Convert $1, $2 placeholders to ? for SQLite compatibility if needed
        // But better to just expect standard SQLite syntax in routes, or simple regex replace here
        // Simple regex replace for $1, $2... to ?
        // Note: This is a basic replacement and might break if $N is inside strings, but sufficient for this constrained app
        const sqliteSql = text.replace(/\$\d+/g, '?');

        if (text.trim().toUpperCase().startsWith('SELECT') || text.trim().toUpperCase().startsWith('RETURNING', 7)) { // Basic check for retrieval
            db.all(sqliteSql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve({ rows: rows, rowCount: rows.length });
                }
            });
        } else {
            // For INSERT, UPDATE, DELETE
            db.run(sqliteSql, params, function (err) {
                if (err) {
                    reject(err);
                } else {
                    // Start shim for RETURNING id
                    // If the query was an INSERT and had RETURNING id, we simulate the return
                    if (this.lastID) {
                        resolve({ rows: [{ id: this.lastID }], rowCount: 1 });
                    } else {
                        resolve({ rows: [], rowCount: this.changes });
                    }
                }
            });
        }
    });
};

// Initialization function to create tables
const initDb = () => {
    const serialize = db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS invoices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invoice_number TEXT NOT NULL UNIQUE,
            customer_name TEXT NOT NULL,
            customer_address TEXT,
            invoice_date DATE NOT NULL,
            gstin TEXT,
            total_amount DECIMAL(10, 2) NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS invoice_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invoice_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            hsn_sac TEXT,
            quantity REAL NOT NULL,
            unit TEXT,
            price_per_unit DECIMAL(10, 2) NOT NULL,
            gst_rate DECIMAL(5, 2),
            amount DECIMAL(10, 2) NOT NULL,
            FOREIGN KEY (invoice_id) REFERENCES invoices (id)
        )`);
    });
};

module.exports = {
    query,
    initDb,
    pool: { // Mocking the pool logic for transaction management in routes
        connect: () => Promise.resolve({
            query: (text, params) => query(text, params),
            release: () => { }, // No-op
        })
    }
};
