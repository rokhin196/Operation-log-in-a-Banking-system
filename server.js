
const express = require('express');
const pool = require('./db');

const app = express();

app.use(express.json());
app.use(express.static('public'));

// GET all operations
app.get('/operations', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM operations ORDER BY id'
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET operation by ID
app.get('/operations/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM operations WHERE id = $1',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Operation not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST new operation
app.post('/operations', async (req, res) => {
    try {
        const { account_id, operation_type, amount, description } = req.body;

        if (!account_id || !operation_type ||
            !['DEPOSIT', 'WITHDRAWAL', 'TRANSFER'].includes(operation_type) ||
            amount === undefined || !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {
            return res.status(400).json({ message: 'Invalid operation data' });
        }

        const result = await pool.query(
            `INSERT INTO operations
            (account_id, operation_type, amount, description)
            VALUES ($1, $2, $3, $4) RETURNING *`,
            [account_id, operation_type, amount, description || null]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT update operation
app.put('/operations/:id', async (req, res) => {
    try {
        const { account_id, operation_type, amount, description } = req.body;

        if (!account_id || !['DEPOSIT', 'WITHDRAWAL', 'TRANSFER'].includes(operation_type) ||
            amount === undefined || !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0) {
            return res.status(400).json({ message: 'Invalid operation data' });
        }

        const result = await pool.query(
            `UPDATE operations
            SET account_id = $1,
                operation_type = $2,
                amount = $3,
                description = $4
            WHERE id = $5 RETURNING *`,
            [account_id, operation_type, amount, description || null, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Operation not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE operation
app.delete('/operations/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM operations WHERE id = $1 RETURNING *',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Operation not found' });
        }

        res.json({ message: 'Operation deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => {
    console.log('Banking Log running at http://localhost:3000');
});
