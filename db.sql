

CREATE DATABASE skateproject;
GO

USE skateproject;
GO

USE master;
GO

ALTER DATABASE skateproject SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
GO
DROP DATABASE skateproject;
GO


CREATE TABLE users(
    id INT IDENTITY(1,1) PRIMARY KEY,
    username NVARCHAR(255) NOT NULL UNIQUE,
    password NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) NOT NULL UNIQUE,
    createdat DATETIME DEFAULT GETDATE()
);

CREATE TABLE products(
    id INT IDENTITY(1,1) PRIMARY KEY,
    title NVARCHAR(255) NOT NULL,
    description VARCHAR(1000),
    price DECIMAL(10,2) NOT NULL,
    image NVARCHAR(500),
    category NVARCHAR(255),
    stock INT DEFAULT 0,
    createdat DATETIME DEFAULT GETDATE()
);

CREATE TABLE cart_items(
    id INT IDENTITY(1,1) PRIMARY KEY,
    userid INT NOT NULL REFERENCES users(id),
    productid INT REFERENCES products(id),
    quantity INT NOT NULL
);

CREATE TABLE orders(
    id INT IDENTITY(1,1) PRIMARY KEY,
    userid INT NOT NULL REFERENCES users(id),
    totalprice DECIMAL(10,2),
    status NVARCHAR(50) DEFAULT 'pending',
    createdat DATETIME DEFAULT GETDATE()
);

CREATE TABLE order_items(
    id INT IDENTITY(1,1) PRIMARY KEY,
    orderid INT NOT NULL REFERENCES orders(id),
    productid INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL,
    priceatpurchase DECIMAL (10,2) NOT NULL
);

---------------------------------------------------------

GO
CREATE OR ALTER PROCEDURE getUserByUserName
    @username NVARCHAR(255)
AS
BEGIN
    SELECT id, username, password, email
    FROM users
    WHERE username = @username
END

GO
CREATE OR ALTER PROCEDURE addUser
   @username NVARCHAR(255),
    @password NVARCHAR(255),
    @email NVARCHAR(255)
AS
BEGIN
    INSERT INTO users 
        (username, password, email)
    VALUES 
        (@username, @password, @email);
END

---------------------------------------------------------products

GO
CREATE OR ALTER PROCEDURE getAllProducts
AS
BEGIN
    SELECT *
    FROM products
END

GO
CREATE OR ALTER PROCEDURE getProductsByCategory
    @category NVARCHAR(255)
AS
BEGIN
    SELECT *
    FROM products
    WHERE category = @category
END

GO
CREATE OR ALTER PROCEDURE getProductById
    @id INT
AS
BEGIN
    SELECT *
    FROM products
    WHERE id = @id
END

---------------------------------------------------------
-- cart_items

GO
CREATE OR ALTER PROCEDURE addToCart
    @userid INT,
    @productid INT,
    @quantity INT
AS
BEGIN
    INSERT INTO cart_items (userid, productid, quantity)
    VALUES (@userid, @productid, @quantity)
END

GO
CREATE OR ALTER PROCEDURE getCartByUser
    @userid INT
AS
BEGIN
    SELECT 
        cart_items.id,
        products.title,
        products.price,
        products.image,
        cart_items.quantity
    FROM cart_items 
    JOIN products ON cart_items.productid = products.id
    WHERE cart_items.userid = @userid
END

GO
CREATE OR ALTER PROCEDURE removeFromCart
    @cartid INT
AS
BEGIN
    DELETE FROM cart_items
    WHERE id = @cartid
END

--------------------------------------------------------- 
-- orders

GO
CREATE OR ALTER PROCEDURE createOrder
    @userid INT,
    @totalprice DECIMAL(10,2)
AS
BEGIN
    INSERT INTO orders (userid, totalprice)
    VALUES (@userid, @totalprice)

    SELECT SCOPE_IDENTITY() AS neworderid
END

--------------------------------------------------------- insert data
DELETE FROM products;
DBCC CHECKIDENT ('products', RESEED, 0);

INSERT INTO products (title, description, price, image, category, stock) VALUES
-- SKATEBOARDS
('REAL CHIMA 20 YEARS 8.25" SKATEBOARD DECK (WHITE)', 'Classic street skateboard', 215.99, '/products-Images/Skateboards/skate1.png', 'Skateboards', 20),
('MAGENTA TEAM BIG BRUSH 8.5" SKATEBOARD DECK (MULTI)', 'Professional maple deck', 350.99, '/products-Images/Skateboards/skate2.png', 'Skateboards', 18),
('KROOKED UNA SPIRIT ANIMAL TF 8.5" SKATEBOARD DECK', 'Wide deck for stability', 300.99, '/products-images/Skateboards/skate3.png', 'Skateboards', 14),
('PISSDRUNX ORIGINAL LOGO 8.375" SKATEBOARD DECK PINK', 'Clean design pink deck', 400.99, '/products-images/Skateboards/skate4.png', 'Skateboards', 16),
('SKATEDELUXE YIN YANG TWIN TAIL 8" SKATEBOARD DECK', 'High performance advanced riders', 350.99, '/products-images/Skateboards/skate5.png', 'Skateboards', 10),
('SKATEDELUXE ROSE 8.5" SKATEBOARD DECK', 'Designed for city tricks', 250.99, '/products-images/Skateboards/skate7.png', 'Skateboards', 12),
('Globe Goodstock Skateboard', '7-ply maple deck', 290.99, '/products-images/Skateboards/skat6.png', 'Skateboards', 13),
('Fish Skateboards Skateboard Pro Retro Blue', 'Retro blue pro skateboard', 270.99, '/products-images/Skateboards/skate9.png', 'Skateboards', 11),
('PISSDRUNX ORIGINAL LOGO 8.375" SKATEBOARD DECK', 'Perfect for parks and bowls', 350.99, '/products-images/Skateboards/skate8.png', 'Skateboards', 9),

-- SURFSKATES
('YOW MUNDAKA 32" (81,3CM) SURFSKATE CRUISER (BLUE)', 'Surf-style carving', 500.99, '/products-images/Surfskates/Cruiser1.png', 'Surfskates', 10),
('GLOBE SUN CITY 2 30.75" (78,1CM) SURF SKATE CRUISER (LAZY DAISY)', 'Smooth carving surf training', 650.99, '/products-images/Surfskates/Cruiser2.png', 'Surfskates', 9),
('YOW VERMONT 28.5" (72,4CM) SURF CRUISER 2025', 'Flexible bamboo surfskate', 700.99, '/products-images/Surfskates/Cruiser3.png', 'Surfskates', 7),
('LONG ISLAND ENDLESS 28" (71,12CM) CRUISER 2021', 'Designed for land practice', 690.99, '/products-images/Surfskates/Cruiser4.png', 'Surfskates', 6),
('INPEDDO BLACK CARPET 31.125" (79CM) CRUISER (BLACK)', 'Deep carving board', 790.99, '/products-images/Surfskates/Cruiser5.png', 'Surfskates', 8),
('YOW TEAHUPOO 34" (86,4CM) SURFSKATE CRUISER (BROWN)', 'Smooth riding cruiser', 780.99, '/products-images/Surfskates/Cruiser6.png', 'Surfskates', 10),
('GLOBE COSTA 31.5" (80CM) CRUISER (ON SHORE LOW TIDE)', 'Responsive surfskate trucks', 999.99, '/products-images/Surfskates/Cruiser7.png', 'Surfskates', 5),
('GLOBE BLAZER 26" (66CM) CRUISER (COCONUT SKY)', 'City carving cruiser', 900.99, '/products-images/Surfskates/Cruiser8.png', 'Surfskates', 7),

-- WHEELS
('BONES X FORMULA V5 WHEELS (WHITE ORANGE) 54 MM 95A 4 PACK', 'Hard street wheels', 119.99, '/products-images/Wheels/wheels1.png', 'Wheels', 25),
('SPITFIRE BURNERS BIGHEAD WHEELS (WHITE) 55 MM 99A 4 PACK', 'Park skating wheels', 150.99, '/products-images/Wheels/wheels2.png', 'Wheels', 20),
('ANTIX REPITAT CRUISER WHEELS (BLACK) 62 MM 80A 4 PACK', 'Soft cruiser wheels', 120.99, '/products-images/Wheels/wheels3.png', 'Wheels', 18),
('SPITFIRE FORMULA FOUR OG CLASSICS WHEELS (NATURAL) 52 MM 99A 4 PACK', 'OG classic wheels', 180.99, '/products-images/Wheels/wheels4.png', 'Wheels', 14),
('SPITFIRE FORMULA FOUR CONICAL FULL WHEELS (NATURAL) 58 MM 97A 4 PACK', 'Conical full wheels', 200.99, '/products-images/Wheels/wheels5.png', 'Wheels', 16),

-- ACCESSORIES
('INDEPENDENT SPARE PARTS KIT BOLT PACK', 'Repair kit', 110.99, '/products-images/Accessories/equipment1.png', 'Equipment', 30),
('SKATEDELUXE MULTI SKATE-TOOL (SILVER)', 'Multi-purpose tool', 50.99, '/products-images/Accessories/equipment2.png', 'Equipment', 28),
('ACE LOW 91A/86A BUSHINGS (WHITE) 2 PACK', 'Truck bushings', 30.99, '/products-images/Accessories/equipment3.png', 'Equipment', 20),
('SKATEDELUXE SQUARE SKATEWAX (BLACK WHITE SWIRL)', 'Skate wax', 60.99, '/products-images/Accessories/equipment4.png', 'Equipment', 35),
('ORIGIN 144 HOLLOW TRUCK (POLISHED) 8.25"', 'Hollow light truck', 150.99, '/products-images/Accessories/equipment5.png', 'Equipment', 12);

SELECT * FROM users

EXEC getUserByUserName @username = 'noa'

SELECT * FROM cart_items;

SELECT userid, count(*) FROM cart_items GROUP BY userid;

SELECT userid, count(*) as items_count FROM cart_items GROUP BY userid;

DELETE FROM cart_items


