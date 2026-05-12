async function loadProducts(category) {

  const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active'); 
        
        if (btn.innerText.toLowerCase() === category.toLowerCase()) {
            btn.classList.add('active'); 
        }
    });


  let url = "http://localhost:3005/products"; 
  if (category && category !== "all") {
    url = `http://localhost:3005/products/category/${category}`;
  }

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
        const errorData = await response.json();
        console.error("Server Error details:", errorData);
        throw new Error(`Server error: ${response.status}`);
    }

    const products = await response.json();
    const container = document.getElementById("productsContainer");
    
    if (!container) return;
    container.innerHTML = ""; 

    if (!Array.isArray(products) || products.length === 0) {
      container.innerHTML = "<p>No products found</p>";
      return;
    }

    products.forEach(product => {
      container.innerHTML += `
        <div class="product-card">
          <div class="product-image">
            <img src="${product.image}" alt="${product.title}">
          </div>
          <div class="product-info">
            <h3>${product.title}</h3>
            <p class="price">${product.price}₪</p>
            <button class="add-cart" onclick="addToCart(${product.id})">Add to Cart</button>          
            </div>
        </div>
      `;
    });
  } catch (err) {
    console.error("Error loading products:", err);
    document.getElementById("productsContainer").innerHTML = "<p>נראה שיש בעיה בחיבור לשרת הנתונים.</p>";
  }
}

window.onload = () => {
  loadProducts("Skateboards");
};

async function addToCart(productId) {
    const token = localStorage.getItem('myToken');
    
    if (!token) {
        alert("Please sign in to build your Cart!");
        window.location.href = '/Signin-Signup/signin.html';
        return;
    }

    try {
        const response = await fetch('/cart/add', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ productId, quantity: 1 })
        });

        if (response.ok) {
            alert("Added to your Cart!");
        } else if (response.status === 403) {
            alert("Session expired. Please sign in again.");
        }
    } catch (err) {
        console.error("Error:", err);
    }
}

