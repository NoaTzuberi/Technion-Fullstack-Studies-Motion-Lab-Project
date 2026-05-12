document.addEventListener('DOMContentLoaded', () => {
    loadCart();
});

async function loadCart() {
    const token = localStorage.getItem('myToken');
    const container = document.getElementById('cartItems');

    if (!token) {
        container.innerHTML = '<p class="empty-msg">Please <a href="/Signin-Signup/signin.html" class="orange">Sign In</a> to see your loadout.</p>';
        return;
    }

    try {
        const response = await fetch('/cart', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const items = await response.json();
            renderCart(items);
        } else {
            container.innerHTML = '<p class="empty-msg">Error loading your items.</p>';
        }
    } catch (err) {
        console.error("Connection error:", err);
    }
}

function renderCart(items) {
    const container = document.getElementById('cartItems'); 
    const subtotalElement = document.getElementById('subtotal'); 
    const totalElement = document.getElementById('totalPrice'); 
    
    if (items.length === 0) {
        container.innerHTML = '<h2 class="empty-msg">YOUR LOADOUT IS EMPTY</h2>';
        if(subtotalElement) subtotalElement.innerText = "0.00$";
        if(totalElement) totalElement.innerText = "0.00$";
        return;
    }

    let total = 0;
    container.innerHTML = ''; 

    items.forEach(item => {
        total += item.price * item.quantity;
        
        container.innerHTML += `
            <div class="cart-item-row">
                <img src="${item.image}" alt="${item.title}" class="cart-img">
                <div class="item-details">
                    <h3>${item.title}</h3>
                    <p class="item-price">${item.price}$</p>
                    <p class="qty">QTY: ${item.quantity}</p>
                </div>
                <button class="remove-btn" onclick="deleteItem(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    });

    if(subtotalElement) subtotalElement.innerText = total.toFixed(2) + "$";
    if(totalElement) totalElement.innerText = total.toFixed(2) + "$";
}

async function deleteItem(cartId) {
    const token = localStorage.getItem('myToken');
    
    if (!confirm("Remove this item?")) return;

    try {
        const response = await fetch(`/cart/remove/${cartId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            loadCart(); // טוען מחדש את העגלה המעודכנת מהשרת
        }
    } catch (err) {
        console.error("Delete failed:", err);
    }
}