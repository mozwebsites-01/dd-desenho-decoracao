// Gera imagens provisórias monocromáticas (WebP) claramente identificadas.
// Substitua os ficheiros em /public/images/* por fotografias reais com o mesmo nome,
// ou altere os caminhos no painel administrativo.
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve("public/images");
const rnd = (seed) => {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
};
const tag = (w, h, dark) =>
  `<text x="${w - 24}" y="${h - 22}" text-anchor="end" font-family="Helvetica, Arial" font-size="${Math.round(w / 70)}" letter-spacing="3" fill="${dark ? "#8a8a8a" : "#9a9a9a"}">IMAGEM PROVISÓRIA · D&amp;D</text>`;

function interior(w, h, seed, dark) {
  const r = rnd(seed);
  const bg = dark ? ["#141414", "#1c1c1c", "#262626"] : ["#ececec", "#e2e2e2", "#d6d6d6"];
  const ink = dark ? ["#2e2e2e", "#3a3a3a", "#0b0b0b"] : ["#bdbdbd", "#a3a3a3", "#4a4a4a"];
  const floor = Math.round(h * (0.62 + r() * 0.12));
  const winX = Math.round(w * (0.08 + r() * 0.45));
  const winW = Math.round(w * (0.22 + r() * 0.2));
  const sofaX = Math.round(w * (0.1 + r() * 0.4));
  const sofaW = Math.round(w * (0.3 + r() * 0.2));
  const lampX = Math.round(w * (0.65 + r() * 0.25));
  const slats = Array.from({ length: 5 }, (_, i) =>
    `<rect x="${winX + (winW / 5) * i}" y="${h * 0.12}" width="2" height="${floor - h * 0.12}" fill="${bg[0]}" opacity=".6"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <rect width="${w}" height="${h}" fill="${bg[1]}"/>
  <rect x="${winX}" y="${h * 0.12}" width="${winW}" height="${floor - h * 0.12}" fill="${bg[dark ? 2 : 0]}"/>${slats}
  <rect y="${floor}" width="${w}" height="${h - floor}" fill="${bg[2]}"/>
  <rect x="${sofaX}" y="${floor - h * 0.14}" width="${sofaW}" height="${h * 0.1}" fill="${ink[1]}"/>
  <rect x="${sofaX - 10}" y="${floor - h * 0.2}" width="${sofaW + 20}" height="${h * 0.08}" rx="4" fill="${ink[0]}"/>
  <rect x="${sofaX + sofaW * 0.2}" y="${floor - h * 0.03}" width="${sofaW * 0.6}" height="${h * 0.02}" fill="${ink[2]}" opacity=".5"/>
  <line x1="${lampX}" y1="0" x2="${lampX}" y2="${h * 0.32}" stroke="${ink[2]}" stroke-width="2"/>
  <circle cx="${lampX}" cy="${h * 0.34}" r="${h * 0.035}" fill="${ink[2]}"/>
  <rect x="${lampX - w * 0.06}" y="${floor - h * 0.08}" width="${w * 0.12}" height="${h * 0.08}" fill="${ink[1]}"/>
  ${tag(w, h, dark)}</svg>`;
}

const shapes = {
  sofa: (w, h) => `<rect x="${w*.18}" y="${h*.5}" width="${w*.64}" height="${h*.16}" rx="6" fill="#3a3a3a"/><rect x="${w*.16}" y="${h*.4}" width="${w*.68}" height="${h*.14}" rx="10" fill="#555"/><rect x="${w*.22}" y="${h*.66}" width="8" height="${h*.05}" fill="#222"/><rect x="${w*.76}" y="${h*.66}" width="8" height="${h*.05}" fill="#222"/>`,
  chair: (w, h) => `<rect x="${w*.38}" y="${h*.25}" width="${w*.24}" height="${h*.3}" rx="8" fill="#4a4a4a"/><rect x="${w*.35}" y="${h*.52}" width="${w*.3}" height="${h*.07}" fill="#333"/><rect x="${w*.37}" y="${h*.59}" width="6" height="${h*.16}" fill="#222"/><rect x="${w*.62}" y="${h*.59}" width="6" height="${h*.16}" fill="#222"/>`,
  table: (w, h) => `<rect x="${w*.15}" y="${h*.45}" width="${w*.7}" height="${h*.04}" fill="#5a4a3a"/><rect x="${w*.2}" y="${h*.49}" width="10" height="${h*.25}" fill="#3a3028"/><rect x="${w*.78}" y="${h*.49}" width="10" height="${h*.25}" fill="#3a3028"/>`,
  lamp: (w, h) => `<line x1="${w/2}" y1="${h*.05}" x2="${w/2}" y2="${h*.4}" stroke="#222" stroke-width="2"/><path d="M${w*.36} ${h*.55} Q${w/2} ${h*.3} ${w*.64} ${h*.55} Z" fill="#2a2a2a"/>`,
  vase: (w, h) => `<path d="M${w*.42} ${h*.3} Q${w*.3} ${h*.5} ${w*.4} ${h*.74} H${w*.6} Q${w*.7} ${h*.5} ${w*.58} ${h*.3} Z" fill="#8c8378"/>`,
  textile: (w, h) => `<rect x="${w*.25}" y="${h*.3}" width="${w*.5}" height="${h*.42}" fill="#b9b2a6"/><g stroke="#9e968a">${Array.from({length:8},(_,i)=>`<line x1="${w*.25}" x2="${w*.75}" y1="${h*.33+i*h*.05}" y2="${h*.33+i*h*.05}"/>`).join("")}</g>`,
  frame: (w, h) => `<rect x="${w*.3}" y="${h*.22}" width="${w*.4}" height="${h*.5}" fill="#111"/><rect x="${w*.33}" y="${h*.26}" width="${w*.34}" height="${h*.42}" fill="#d8d8d8"/><circle cx="${w/2}" cy="${h*.47}" r="${w*.07}" fill="#777"/>`,
  basket: (w, h) => `<path d="M${w*.3} ${h*.42} H${w*.7} L${w*.64} ${h*.72} H${w*.36} Z" fill="#a48e6f"/>`,
  outdoor: (w, h) => `<rect x="${w*.2}" y="${h*.5}" width="${w*.6}" height="${h*.06}" fill="#6b5a45"/><rect x="${w*.22}" y="${h*.38}" width="${w*.08}" height="${h*.3}" fill="#6b5a45"/><rect x="${w*.7}" y="${h*.38}" width="${w*.08}" height="${h*.3}" fill="#6b5a45"/>`,
};
function product(w, h, kind, alt) {
  const bg = alt ? "#e4e4e4" : "#f1f1f1";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>
  <ellipse cx="${w/2}" cy="${h*.76}" rx="${w*.32}" ry="${h*.02}" fill="#000" opacity=".08"/>
  <g transform="${alt ? `translate(${w*0.08} 0) scale(.92)` : ""}">${shapes[kind](w, h)}</g>${tag(w, h, false)}</svg>`;
}

async function out(rel, svg) {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).webp({ quality: 78 }).toFile(file);
}

const jobs = [];
for (let i = 1; i <= 3; i++) jobs.push(out(`hero/hero-${i}.webp`, interior(1920, 1080, i * 7, true)));
for (let i = 1; i <= 6; i++) jobs.push(out(`hero/about-${i}.webp`, interior(1400, 1000, i * 13, i % 2 === 0)));
for (let p = 1; p <= 8; p++) for (let g = 1; g <= 4; g++)
  jobs.push(out(`projects/project-${p}-${g}.webp`, interior(1600, g % 2 ? 1100 : 1400, p * 31 + g, (p + g) % 3 === 0)));
for (let i = 1; i <= 8; i++) jobs.push(out(`services/service-${i}.webp`, interior(1400, 1000, i * 17, i % 3 === 0)));
for (let i = 1; i <= 6; i++) jobs.push(out(`blog/post-${i}.webp`, interior(1400, 900, i * 23, i % 2 === 1)));
const catKinds = { mobiliario: "sofa", decoracao: "vase", iluminacao: "lamp", texteis: "textile", "casa-e-organizacao": "basket", exterior: "outdoor" };
for (const [slug, kind] of Object.entries(catKinds)) jobs.push(out(`categories/${slug}.webp`, product(1000, 1200, kind, false)));
const kinds = Object.keys(shapes);
for (const kind of kinds) {
  jobs.push(out(`products/${kind}-a.webp`, product(1000, 1200, kind, false)));
  jobs.push(out(`products/${kind}-b.webp`, product(1000, 1200, kind, true)));
}
await Promise.all(jobs);
console.log(`Geradas ${jobs.length} imagens provisórias em public/images`);
