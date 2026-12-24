import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { build } from './build.mjs';

const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';

await build();
createServer(async (request, response) => {
  if (request.url?.split('?')[0] === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const filename = await build(); // Reload your browser to see edits.
    const html = await readFile(filename);
    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    response.end(request.method === 'HEAD' ? undefined : html);
  } catch (error) {
    console.error(error);
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Build failed. See the dev server console.');
  }
}).listen(port, host, () => console.log(`Date Deck running at http://${host}:${port}`));
