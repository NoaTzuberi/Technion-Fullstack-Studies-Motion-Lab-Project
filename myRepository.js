const { connectDB } = require('./db');
const sql = require('mssql');

// ----------------------user----------------------------

async function getUserByUserName(username) {
    try {
        let pool = await connectDB();
        let result = await pool.request()
            .input('username', sql.NVarChar, username)
            .execute('getUserByUserName');
        
        console.log("SQL Result for", username, ":", result.recordset); 

        if (result.recordset.length > 0) {
            return result.recordset[0];
        }
        return null; 
    } catch (err) {
        console.error("Repository Error:", err);
        throw err;
    }
}

async function addUser(username, hashedPassword, email) {
    try {
        let pool = await connectDB();
        await pool.request()
            .input('username', sql.NVarChar, username)
            .input('password', sql.NVarChar, hashedPassword)
            .input('email', sql.NVarChar, email)
            .execute('addUser');
    } catch (err) {
        console.error("SQL Error in addUser:", err);
        throw err; 
    }
}
// -----------------products-----------------------
async function getAllProducts() {
    try {
        let pool = await connectDB(); 
        let result = await pool.request().execute('getAllProducts');
        return result.recordset;
    } catch (err) {
        console.error("SQL Error in getAllProducts:", err);
        throw err;
    }
}

async function getProductsByCategory(category) {
    try {
        let pool = await connectDB();
        let result = await pool.request()
            .input('category', sql.NVarChar, category)
            .execute('getProductsByCategory'); 
        return result.recordset;
    } catch (err) {
        console.error("SQL Error in getProductsByCategory:", err);
        throw err;
    }
}

async function getProductById(id) {
    try {
        let pool = await connectDB();
        let result = await pool.request()
            .input('id', sql.Int, id)
            .execute('getProductById');
        return result.recordset;
    } catch (err) {
        console.error("SQL Eroor in getProductById", err)
        throw err;
    }
    
}

// -------------------------cart-------------------------

async function addToCart(userid, productid, quantity) {
    try {
        let pool = await connectDB();
        await pool.request()
            .input('userid', sql.Int, userid)
            .input('productid', sql.Int, productid) 
            .input('quantity', sql.Int, quantity)
            .execute('addToCart');
    } catch (err) {
        console.error("SQL Error in addToCart:", err);
        throw err;
    }
}

async function getCartByUser(userid) {
    try {
        let pool = await connectDB(); 
        const result = await pool.request()
            .input('userid', sql.Int, userid)
            .execute('getCartByUser');
        return result.recordset;
    } catch (err) {
        console.error("SQL Error in getCartByUser:", err);
        throw err;
    }
}

async function removeFromCart(cartid) {
    try {
        let pool = await connectDB();
        await pool.request()
            .input('cartid', sql.Int, cartid)
            .execute('removeFromCart');
    } catch (err) {
        console.error("SQL Error in removeFromCart:", err);
        throw err;
    }
}


// -------------------------cart-------------------------



module.exports = { 
    getUserByUserName, 
    addUser,
    getAllProducts,
    getProductsByCategory,
    getProductById,
    addToCart,
    getCartByUser,
    removeFromCart
};



