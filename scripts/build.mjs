import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const src = path.join(root, 'src');
const readText = (file) => readFile(path.join(src, file), 'utf8');

// The originally published Site is one self-contained HTML file. Reassemble it
// from editable sources so the "Download personalized gift" feature also works offline.
// With gift: true, the page hides the editor and asks search engines not to index it.
export async function build({ gift = false } = {}) {
  const manifest = JSON.parse(await readText('fonts/fontfaces.json'));
  const fontRules = await Promise.all(manifest.map(async ({ file, family, declarations }) => {
    const font = await readFile(path.join(src, 'fonts', file));
    return `@font-face{font-family:"${family}";src:url(data:font/ttf;base64,${font.toString('base64')}) format("truetype");${declarations}}`;
  }));
  const [page, styles, deck, app, licenses] = await Promise.all([
    readText('page.html'), readText('styles.css'), readText('deck.json'),
    readText('app.js'), readText('fonts/LICENSES.txt')
  ]);
  JSON.parse(deck); // fail early on invalid card data
  const replacements = {
    '@@STYLES@@': '\n' + fontRules.join('\n') + styles,
    '@@DECK@@': deck.replace(/</g, '\\u003c'),
    '@@APP@@': app,
    '@@FONT_LICENSES@@': licenses
  };
  const template = gift
    ? page.replace('data-gift="false"', 'data-gift="true"')
        .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <meta name="robots" content="noindex,nofollow">')
    : page;
  const output = template.replace(/@@(?:STYLES|DECK|APP|FONT_LICENSES)@@/g, token => replacements[token]);
  const dir = path.join(root, 'dist');
  await mkdir(dir, { recursive: true });
  const target = path.join(dir, 'index.html');
  await writeFile(target, output);
  return target;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log('Built', await build({ gift: process.argv.includes('--gift') }));
}
