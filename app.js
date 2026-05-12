require('dotenv').config(); 
const express = require('express');
const myRepository = require('./myRepository');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sql = require('mssql');
const authenticateToken = require('./authMiddleware');

const app = express();
const port = 3005;

app.use(express.json()); 
app.use(express.static('public'));

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: { encrypt: false, trustServerCertificate: true }
};

const poolPromise = sql.connect(dbConfig);


app.post('/signup', async (req, res) => {
    const { username, password, email } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await myRepository.addUser(username, hashedPassword, email);
        res.status(201).json({ theMsg: 'Success' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ theMsg: 'Error registering user' });
    }
});

app.post('/signin', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await myRepository.getUserByUserName(username);
        
        if (!user) {
            return res.status(401).json({ theMsg: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ theMsg: 'Invalid credentials' });
        }
        
        const token = jwt.sign(
            { 
                username: user.username, 
                id: user.id,
                email: user.email 
            }, 
            process.env.JWT_SECRET , 
            { expiresIn: '1h' }
        );

        res.json({ 
            token, 
            username: user.username, 
            theMsg: 'Success' 
        });

    } catch (err) {
        console.error("Signin Crash:", err.message);
        res.status(500).json({ theMsg: 'Internal Server Error' });
    }
});

app.get('/protected', authenticateToken, (req, res) => {
    res.json({ theMsg: `Welcome ${req.user.username}, you have access!` });
});

app.get("/products", async (req, res) => {
  try {
    const products = await myRepository.getAllProducts();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.get("/products/category/:category", async (req, res) => {
  try {
    const category = req.params.category;
    const products = await myRepository.getProductsByCategory(category);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch category" });
  }
});

app.post('/cart/add', authenticateToken, async (req, res) => {
    // שימי לב: שינינו ל-productId עם I גדולה כדי להתאים למה שמגיע מהדפדפן
    const { productId, quantity } = req.body; 
    const userid = req.user.id; 

    console.log(`--- FIXING --- Extracted Product: ${productId}`);

    try {
        await myRepository.addToCart(userid, productId, quantity || 1);
        res.status(200).json({ theMsg: 'Product added to loadout' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ theMsg: 'Error adding to cart' });
    }
});

app.get('/cart', authenticateToken, async (req, res) => {
    try {
        const userid = req.user.id; 
        
        console.log("-----------------------");
        console.log("DEBUG: Requesting cart for User ID:", userid);

        if (!userid) {
            console.log("DEBUG: No User ID found in token!");
            return res.status(401).json({ error: "No user ID" });
        }

        const cartItems = await myRepository.getCartByUser(userid);
        
        console.log("DEBUG: SQL returned", cartItems ? cartItems.length : 0, "items");
        console.log("DEBUG: Full data from SQL:", cartItems);
        console.log("-----------------------");

        res.json(cartItems || []);
    } catch (err) {
        console.error("DEBUG: Route error:", err);
        res.status(500).json({ error: 'Failed' });
    }
});

app.delete('/cart/remove/:id', authenticateToken, async (req, res) => {
    try {
        const cartId = req.params.id;
        await myRepository.removeFromCart(cartId);
        res.json({ theMsg: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete' });
    }
});

app.listen(port, () => {
    console.log(`🚀 Server is running on http://localhost:${port}`);
});