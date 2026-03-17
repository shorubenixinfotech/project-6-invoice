const express = require('express');
const router = express.Router();
const db = require('../db');

// Get next invoice number
router.get('/next-number', async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date ? new Date(date) : new Date();
        const year = targetDate.getFullYear();
        const prefix = `INV ${year} `; // Space instead of slash

        const result = await db.query('SELECT invoice_number FROM invoices WHERE invoice_number LIKE $1', [`${prefix}%`]);

        let maxSeq = 0;
        result.rows.forEach(row => {
            // Expected format: "INV 2026 1"
            // We can replace the prefix to get the number part
            if (row.invoice_number.startsWith(prefix)) {
                const numberPart = row.invoice_number.substring(prefix.length);
                const seq = parseInt(numberPart, 10);
                if (!isNaN(seq) && seq > maxSeq) {
                    maxSeq = seq;
                }
            }
        });

        const nextNumber = `${prefix}${maxSeq + 1}`;
        res.json({ nextNumber });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error generating number' });
    }
});

// Get all invoices
router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM invoices ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get single invoice
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const invoiceResult = await db.query('SELECT * FROM invoices WHERE id = $1', [id]);
        if (invoiceResult.rows.length === 0) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        const itemsResult = await db.query('SELECT * FROM invoice_items WHERE invoice_id = $1', [id]);

        res.json({ ...invoiceResult.rows[0], items: itemsResult.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create new invoice
router.post('/', async (req, res) => {
    const client = await require('../db').pool.connect();
    try {
        await client.query('BEGIN');

        const {
            invoice_number,
            bill_number,
            customer_name,
            customer_address,
            invoice_date,
            gstin,
            total_amount,
            items
        } = req.body;

        const invoiceRes = await client.query(
            `INSERT INTO invoices (invoice_number, bill_number, customer_name, customer_address, invoice_date, gstin, total_amount)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [invoice_number, bill_number, customer_name, customer_address, invoice_date, gstin, total_amount]
        );

        const invoiceId = invoiceRes.rows[0].id;

        for (const item of items) {
            await client.query(
                `INSERT INTO invoice_items (invoice_id, description, hsn_sac, quantity, unit, price_per_unit, gst_rate, amount)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                [invoiceId, item.description, item.hsn_sac, item.quantity, item.unit, item.price_per_unit, item.gst_rate, item.amount]
            );
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Invoice created successfully', id: invoiceId });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Error creating invoice: ' + err.message });
    } finally {
        client.release();
    }
});

module.exports = router;
