import { readFileSync } from 'fs';
import { resolve } from 'path';

const PORT = 5173;
const HOST = 'localhost';

const server = Bun.serve({
  port: PORT,
  hostname: HOST,
  async fetch(req) {
    const url = new URL(req.url);
    let filePath = url.pathname;

    if (filePath === '/') {
      filePath = '/index.html';
    }

    try {
      const fullPath = resolve(process.cwd(), '.' + filePath);
      const file = Bun.file(fullPath);
      
      if (await file.exists()) {
        let content = await file.text();
        
        if (filePath.endsWith('.html')) {
          return new Response(content, {
            headers: { 'Content-Type': 'text/html' },
          });
        } else if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
          return new Response(content, {
            headers: { 'Content-Type': 'application/typescript' },
          });
        } else if (filePath.endsWith('.js')) {
          return new Response(content, {
            headers: { 'Content-Type': 'application/javascript' },
          });
        } else if (filePath.endsWith('.css')) {
          return new Response(content, {
            headers: { 'Content-Type': 'text/css' },
          });
        }
        
        return new Response(content);
      }
    } catch (e) {
      console.error('Error serving file:', e);
    }

    return new Response('Not Found', { status: 404 });
  },
});

console.log(`Dev server running at http://${HOST}:${PORT}`);
