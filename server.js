const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = Number(process.env.PORT || 3000);
let currentPort = PORT;
const ROOT_DIR = __dirname;
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function serveFile(req, filePath, stats, res) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  if (!stats.isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 - File Not Found</h1>');
    return;
  }

  const headers = {
    'Content-Type': contentType,
    'Content-Length': stats.size,
    'Last-Modified': stats.mtime.toUTCString()
  };
  const etag = `"${stats.size.toString(16)}-${stats.mtimeMs.toString(16)}"`;
  headers.ETag = etag;

  if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.woff', '.woff2', '.ttf'].includes(ext)) {
    headers['Cache-Control'] = 'public, max-age=31536000, immutable';
  } else if (['.html', '.css', '.js'].includes(ext)) {
    headers['Cache-Control'] = 'no-cache';
  }

  if (reqFresh(req, etag)) {
    res.writeHead(304, headers);
    res.end();
    return;
  }

  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', (err) => {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    res.end(`Sorry, check with the site admin for error: ${err.code} ..\n`);
  });
  stream.pipe(res);
}

function reqFresh(req, etag) {
  return req.headers['if-none-match'] === etag;
}

// Create HTTP server
const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      'Allow': 'GET, HEAD',
      'Content-Type': 'text/plain; charset=utf-8'
    });
    res.end('Method Not Allowed\n');
    return;
  }

  let pathname;

  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad request\n');
    return;
  }

  if (path.posix.basename(pathname) === 'server.js' || pathname.split('/').some((segment) => segment.startsWith('.'))) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 - File Not Found</h1>');
    return;
  }

  // Default to index.html for root path
  if (pathname === '/') {
    pathname = '/index.html';
  }

  let filePath = path.resolve(ROOT_DIR, `.${pathname}`);

  if (filePath !== ROOT_DIR && !filePath.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden\n');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 - File Not Found</h1>');
        return;
      }

      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Sorry, check with the site admin for error: ' + err.code + ' ..\n');
      return;
    }

    if (stats.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      fs.stat(filePath, (indexErr, indexStats) => {
        if (indexErr) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<h1>404 - File Not Found</h1>');
          return;
        }
        serveFile(req, filePath, indexStats, res);
      });
      return;
    }

    serveFile(req, filePath, stats, res);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`⚠️ Port ${currentPort} is in use, trying port ${currentPort + 1}...`);
    startServer(currentPort + 1);
  } else {
    console.error('Server error:', err);
  }
});

// Start server with port conflict handling
function startServer(port) {
  currentPort = port;
  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}`;
    console.log(`🚀 Server running at ${url}`);
    console.log(`Press Ctrl+C to stop the server\n`);

    // Open in default browser
    const platform = process.platform;
    let command;

    switch (platform) {
      case 'darwin':
        command = `open "${url}"`;
        break;
      case 'win32':
        command = `start ${url}`;
        break;
      case 'linux':
        command = `xdg-open "${url}"`;
        break;
      default:
        console.log(`Please open ${url} in your browser`);
        return;
    }

    exec(command, (error) => {
      if (error) {
        console.log(`Please open ${url} in your browser manually`);
      }
    });
  });
}

startServer(PORT);
