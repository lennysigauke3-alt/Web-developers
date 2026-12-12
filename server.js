// ===== MELTPROOF BACK-END - ALL IN ONE FILE =====
// No need for package.json! This uses only Node.js built-in tools.
// Run with: node server.js

const http = require('http');
const fs = require('fs');

// --- 1. OUR MENU ---
let menu = [
  { id: 1, flavour: "Vanilla", price: 1 },
  { id: 2, flavour: "Chocolate", price: 1.50 },
  { id: 3, flavour: "Strawberry", price: 1.50 },
  { id: 4, flavour: "Mango", price: 2 }
];

// --- 2. CREATE SERVER ---
const server = http.createServer((req, res) => {
  // Allow Front-End to talk to Back-End
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') { res.end(); return; }

  // --- A. GET MENU: /api/menu ---
  if (req.url === '/api/menu' && req.method === 'GET') {
    res.end(JSON.stringify(menu));
    return;
  }

  // --- B. MAKE ORDER: /api/order ---
  if (req.url === '/api/order' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { name, flavour, qty, phone } = JSON.parse(body);

      // Find price
      const item = menu.find(m => m.flavour === flavour);
      if (!item) { res.end(JSON.stringify({ error: "Flavour not found" })); return; }

      const total = item.price * qty;

      const newOrder = {
        id: Date.now(),
        name: name,
        flavour: flavour,
        qty: qty,
        phone: phone,
        total: total,
        time: new Date().toLocaleString(),
        status: "New"
      };

      // Save to orders.json
      let orders = [];
      if (fs.existsSync('orders.json')) {
        orders = JSON.parse(fs.readFileSync('orders.json'));
      }
      orders.push(newOrder);
      fs.writeFileSync('orders.json', JSON.stringify(orders, null, 2));

      res.end(JSON.stringify({ 
        message: `Thanks ${name}! Your order is $${total}. We will call you!`,
        order: newOrder 
      }));
    });
    return;
  }

  // --- C. SEE ALL ORDERS: /api/orders (For YOU only) ---
  if (req.url === '/api/orders' && req.method === 'GET') {
    if (fs.existsSync('orders.json')) {
      res.end(fs.readFileSync('orders.json'));
    } else {
      res.end(JSON.stringify([]));
    }
    return;
  }

  // --- D. HOME PAGE ---
  if (req.url === '/') {
    res.end(JSON.stringify({ message: "Meltproof Back-End is Running! 🍦" }));
    return;
  }

  res.end(JSON.stringify({ error: "Not Found" }));
});

// --- 3. START SERVER ---
server.listen(process.env.PORT || 3000, () => {
  console.log("MELTPROOF BACK-END RUNNING! Go to http://localhost:3000");
  console.log("Menu: http://localhost:3000/api/menu");
  console.log("Orders: http://localhost:3000/api/orders");
});