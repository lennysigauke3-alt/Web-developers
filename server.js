const http = require('http');
const fs = require('fs');

let menu = [
  { id: 1, name: "Vanilla Dream", price: 2.5 },
  { id: 2, name: "Choco Blast", price: 3.0 },
  { id: 3, name: "Strawberry Swirl", price: 2.8 }
];

let orders = [];

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  // HOME PAGE - Show real Meltproof website
  if (req.url === '/') {
    res.writeHead(200, {'Content-Type': 'text/html'});
    return res.end(fs.readFileSync('icecream.html'));
  }

  // MENU API
  if (req.url === '/api/menu' && req.method === 'GET') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify(menu));
  }

  // GET ORDERS
  if (req.url === '/api/orders' && req.method === 'GET') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify(orders));
  }

  // CREATE ORDER
  if (req.url === '/api/orders' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const order = JSON.parse(body);
        order.id = orders.length + 1;
        order.status = 'received';
        order.createdAt = new Date().toISOString();
        orders.push(order);
        res.writeHead(201, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({ success: true, order }));
      } catch (e) {
        res.writeHead(400, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({ error: 'Invalid order' }));
      }
    });
    return;
  }
  // --- SERVE WEBSITE ---
  if (req.url === '/' || req.url === '/icecream.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(fs.readFileSync('icecream.html'));
    return;
  }

  // --- SERVE AD.MP3 ---
  if (req.url === '/ad.mp3') {
    res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
    res.end(fs.readFileSync('ad.mp3'));
    return;
  }

  res.writeHead(404, {'Content-Type': 'application/json'});
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(process.env.PORT || 3000, () => {
  console.log('Meltproof running!');
});