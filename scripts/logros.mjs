// Genera los logros de descargas y estrellas. Uso: node scripts/logros.mjs carpetaDeSalida
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const USER = 'sebitas80';
const out = process.argv[2] || 'dist';
const headers = { 'User-Agent': 'logros-perfil', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

// Si la API falla, el script se corta y quedan las imágenes anteriores
async function all(route) {
  const items = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/${route}?per_page=100&page=${page}`, { headers });
    if (!res.ok) throw new Error(`${route}: ${res.status}`);
    const batch = await res.json();
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

const repos = await all(`users/${USER}/repos`);
let downloads = 0;
let stars = 0;
// Los forks son proyectos de otros: no se cuentan
for (const repo of repos.filter((r) => !r.fork)) {
  stars += repo.stargazers_count;
  for (const release of await all(`repos/${USER}/${repo.name}/releases`)) {
    for (const asset of release.assets) downloads += asset.download_count;
  }
}

const FONT = "font-family:'Segoe UI',Helvetica,Arial,sans-serif";
const ICON = {
  star: 'M12 1.8l3.1 6.4 7 1-5.1 4.9 1.2 7-6.2-3.3-6.2 3.3 1.2-7L1.9 9.2l7-1z',
  down: 'M10 2h4v9h4.5L12 17.8 5.5 11H10zM4 19h16v3H4z',
};
const icon = (k, x, y, size, extra = '') =>
  `<path transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})" d="${ICON[k]}" fill="#ffffff" ${extra}/>`;
const text = (x, y, size, str, weight = 700, spacing = 0) =>
  `<text x="${x}" y="${y}" style="${FONT}" font-size="${size}" font-weight="${weight}" fill="#ffffff" letter-spacing="${spacing}">${str}</text>`;

const card = (kind, value, title, colors) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="130" viewBox="0 0 300 130">` +
  `<style>.s{transform:skewX(-20deg);animation:b 3.5s ease-in-out infinite}@keyframes b{0%{translate:0 0}60%,100%{translate:480px 0}}</style>` +
  `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
  colors.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join('') +
  `</linearGradient><clipPath id="k"><rect width="300" height="130" rx="20"/></clipPath></defs>` +
  `<g clip-path="url(#k)"><rect width="300" height="130" fill="url(#g)"/>` +
  icon(kind, 248, 66, 150, 'opacity=".18"') +
  `<rect class="s" x="-90" y="-20" width="50" height="180" fill="#ffffff" opacity=".28"/></g>` +
  icon(kind, 36, 34, 30) + text(62, 41, 14, title, 700, 1) +
  text(24, 98, 52, value) + text(24, 118, 13, 'en mis repos', 400) +
  `</svg>\n`;

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'logro-descargas.svg'), card('down', downloads, 'DESCARGAS', ['#064e3b', '#059669', '#34d399']));
writeFileSync(join(out, 'logro-estrellas.svg'), card('star', stars, 'ESTRELLAS TOTALES', ['#78350f', '#f59e0b', '#fde047']));
console.log(`descargas: ${downloads} | estrellas: ${stars}`);
