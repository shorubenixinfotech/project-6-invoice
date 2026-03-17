const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const db = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')));
}

const invoiceRoutes = require('./routes/invoices');

// Routes
app.use('/api/invoices', invoiceRoutes);

// Initialize Database
db.initDb();

// Serve React app for any non-API routes in production
if (process.env.NODE_ENV === 'production') {
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/dist/index.html'));
    });
} else {
    app.get('/', (req, res) => {
        res.send('Invoice Dashboard API');
    });
}

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
