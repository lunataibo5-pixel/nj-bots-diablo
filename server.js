
const http = require('http');
const fs = require('fs');
const path = require('path');

let botStatus = {
  running: false,
  party: '',
  amount: 0
};

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.url === '/api/status') {
    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify(botStatus));
  }

  if (req.url === '/api/start' && req.method === 'POST') {
    let body = '';

    req.on('data', chunk => body += chunk);

    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const amount = Number(data.amount);

        if (!data.party || !Number.isInteger(amount) ||
            amount < 1 || amount > 100) {
          res.writeHead(400);
          return res.end(JSON.stringify({
            error: 'Datos inválidos'
          }));
        }

        botStatus = {
          running: true,
          party: String(data.party),
          amount
        };

        res.writeHead(200, {
          'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
          success: true,
          message: 'Solicitud recibida',
          status: botStatus
        }));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({error: 'JSON inválido'}));
      }
    });

    return;
  }

  if (req.url === '/api/stop' && req.method === 'POST') {
    botStatus.running = false;
    botStatus.party = '';
    botStatus.amount = 0;

    res.writeHead(200, {'Content-Type': 'application/json'});
    return res.end(JSON.stringify({
      success: true,
      message: 'Sistema detenido'
    }));
  }

  const requested = req.url.split('?')[0];
  const file = requested === '/' ? 'index.html' : requested.slice(1);
  const filePath = path.resolve(__dirname, file);

  if (!filePath.startsWith(__dirname + path.sep) ||
      !filePath.endsWith('.html')) {
    res.writeHead(403);
    return res.end('Prohibido');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('No encontrado');
    }

    res.writeHead(200, {'Content-Type': 'text/html'});
    res.end(data);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log('PANEL D!ABLO activo en puerto ' + PORT);
});
