const express = require('express');
const cors = require('cors');
const connection = require('./database_connection'); 

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

// 1. LOGIN
app.post('/api/login', (req, res) => {
    const { dni, password } = req.body;
    connection.query('SELECT * FROM users WHERE dni = ? AND password_hash = ?', [dni, password], (err, results) => {
        if (err) return res.status(500).json({ error: "Error DB: " + err.message });
        
        if (results.length > 0) {
            const user = results[0];
            delete user.password_hash;
            
            // Parsear settings desde TEXTO a OBJETO
            try {
                user.settings = user.settings ? JSON.parse(user.settings) : {};
            } catch (e) { 
                user.settings = {}; 
            }
            
            // Defaults
            user.settings = { limit: 1500, online: true, alias: '', ...user.settings };
            
            res.json({ success: true, user });
        } else {
            res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
        }
    });
});

// 2. ACTUALIZAR PERFIL
app.post('/api/settings', (req, res) => {
    const { userId, settings } = req.body;
    // Convertir Objeto a Texto para guardar
    const settingsStr = JSON.stringify(settings);
    
    connection.query('UPDATE users SET settings = ? WHERE id = ?', [settingsStr, userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// 3. DASHBOARD
app.get('/api/dashboard', (req, res) => {
    const { userId } = req.query;
    // Obtener Usuario fresco
    connection.query('SELECT * FROM users WHERE id = ?', [userId], (err, users) => {
        if (err) return res.status(500).json({ error: err.message });
        if (users.length === 0) return res.status(404).json({ error: "Usuario no encontrado" });

        const user = users[0];
        try { user.settings = user.settings ? JSON.parse(user.settings) : {}; } catch(e) { user.settings = {}; }

        // Obtener Cuentas
        connection.query('SELECT * FROM accounts WHERE user_id = ?', [userId], (err, accounts) => {
            if (err) return res.status(500).json({ error: err.message });

            const savings = accounts.find(a => a.account_type === 'SAVINGS') || { balance: 0, account_number: '---' };
            const wallet = accounts.find(a => a.account_type === 'WALLET') || { balance: 0, account_number: '---' };
            
            const accountIds = accounts.map(a => a.id);
            if (accountIds.length === 0) return res.json({ user, accounts: { savings, wallet }, transactions: [] });

            // Obtener Transacciones
            const txQuery = 'SELECT * FROM transactions WHERE account_id IN (?) ORDER BY transaction_date DESC LIMIT 10';
            connection.query(txQuery, [accountIds], (err, transactions) => {
                const formatted = transactions.map(t => ({
                    id: t.id,
                    date: new Date(t.transaction_date).toLocaleString(),
                    description: t.description,
                    amount: t.transaction_type === 'DEBIT' ? -Number(t.amount) : Number(t.amount),
                    transaction_type: t.transaction_type
                }));
                res.json({ user, accounts: { savings, wallet }, transactions: formatted });
            });
        });
    });
});

// 4. TRANSACCIONES
app.post('/api/transaction', (req, res) => {
    const { userId, type, amount, dest, desc_override } = req.body;
    const numAmount = parseFloat(amount);

    console.log(`Procesando TX: Tipo=${type}, Monto=${numAmount}`);

    connection.query('SELECT * FROM accounts WHERE user_id = ? AND account_type = ?', [userId, type], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ error: `No se encontró cuenta tipo ${type}` });

        const account = results[0];
        if (parseFloat(account.balance) < numAmount) {
            return res.status(400).json({ error: 'Saldo insuficiente' });
        }

        connection.beginTransaction(err => {
            if (err) return res.status(500).json({ error: err.message });

            // Restar saldo
            connection.query('UPDATE accounts SET balance = balance - ? WHERE id = ?', [numAmount, account.id], (err) => {
                if (err) return connection.rollback(() => res.status(500).json({ error: 'Error Saldo' }));

                const description = desc_override || (type === 'WALLET' ? `Yape a ${dest}` : `Transferencia a ${dest}`);
                
                connection.query('INSERT INTO transactions (account_id, amount, description, transaction_type, destination) VALUES (?, ?, ?, "DEBIT", ?)', 
                [account.id, numAmount, description, dest], (err, result) => {
                    if (err) return connection.rollback(() => res.status(500).json({ error: 'Error TX' }));

                    connection.commit(err => {
                        if (err) return connection.rollback(() => res.status(500).json({ error: 'Error Commit' }));
                        res.json({ success: true, txId: result.insertId });
                    });
                });
            });
        });
    });
});

// 5. REGISTRO
app.post('/api/register', (req, res) => {
    const { dni, name, phone, password } = req.body;
    const defaultSettings = JSON.stringify({ limit: 1500, online: true, alias: 'Cuenta Principal' });
    
    // Insertar usuario
    connection.query('INSERT INTO users (dni, full_name, phone, password_hash, role, settings) VALUES (?, ?, ?, ?, "citizen", ?)', 
    [dni, name, phone, password, defaultSettings], (err, result) => {
        if (err) {
            console.error("Error registro:", err);
            return res.status(500).json({ error: 'Error al crear usuario (posible DNI duplicado)' });
        }
        
        const userId = result.insertId;
        const accNum = '04-' + Math.floor(Math.random() * 1000000000);
        const values = [
            [userId, accNum, 'SAVINGS', 2000.00], // Bono Bienvenida
            [userId, phone, 'WALLET', 50.00]
        ];
        
        connection.query('INSERT INTO accounts (user_id, account_number, account_type, balance) VALUES ?', [values], (err) => {
            if (err) console.error("Error cuentas:", err);
            res.json({ success: true });
        });
    });
});

// 6. CONTACTOS
app.get('/api/contacts', (req, res) => {
    const { userId } = req.query;
    connection.query('SELECT * FROM contacts WHERE user_id = ?', [userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, contacts: results });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});