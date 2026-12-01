// Distribui as fotografias de assets-src/freepik pelas imagens do site (WebP otimizado).
import sharp from "sharp";
import path from "node:path";
const SRC = "assets-src/freepik";
const P = (n) => path.join(SRC, { 1: "01-sala-escura", 2: "02-sala-clara", 3: "03-quarto", 4: "04-cozinha", 5: "05-casa-de-banho", 6: "06-jantar", 7: "07-escritorio", 8: "08-restaurante", 9: "09-loft", 10: "10-sofa", 11: "11-poltrona", 12: "12-candeeiro", 13: "13-vasos", 14: "14-texteis", 15: "15-exterior" }[n] + ".jpg");
const out = (rel, n, w, h, pos = "centre") =>
  sharp(P(n)).rotate().resize(w, h, { fit: "cover", position: n === 10 ? "right" : pos }).webp({ quality: 74 }).toFile(path.join("public/images", rel));
const jobs = [];
const add = (...a) => jobs.push(() => out(...a));
add("hero/hero-1.webp", 1, 1920, 1080); add("hero/hero-2.webp", 9, 1920, 1080); add("hero/hero-3.webp", 8, 1920, 1080);
[[1, 2], [2, 6], [3, 9], [4, 3], [5, 7], [6, 6]].forEach(([i, n]) => add(`hero/about-${i}.webp`, n, 1400, 1100));
const projects = [[2, 1, 6, 14], [3, 5, 2, 14], [4, 6, 2, 13], [9, 8, 11, 12], [7, 9, 11, 12], [15, 2, 3, 6], [8, 6, 12, 9], [3, 1, 5, 14]];
projects.forEach((g, p) => g.forEach((n, i) => add(`projects/project-${p + 1}-${i + 1}.webp`, n, 1600, i % 2 ? 1400 : 1100)));
[2, 3, 8, 1, 9, 11, 7, 4].forEach((n, i) => add(`services/service-${i + 1}.webp`, n, 1400, 1050));
[2, 6, 1, 13, 4, 15].forEach((n, i) => add(`blog/post-${i + 1}.webp`, n, 1600, 900));
Object.entries({ mobiliario: 10, decoracao: 13, iluminacao: 12, texteis: 14, "casa-e-organizacao": 4, exterior: 15 }).forEach(([s, n]) => add(`categories/${s}.webp`, n, 1000, 1250));

Object.entries({ sofa: [10, 2], chair: [11, 1], table: [6, 4], lamp: [12, 9], vase: [13, 2], textile: [14, 3], frame: [9, 2], basket: [13, 14], outdoor: [15, 6] })
  .forEach(([k, [a, b]]) => { add(`products/${k}-a.webp`, a, 1000, 1200); add(`products/${k}-b.webp`, b, 1000, 1200); });
for (const j of jobs) await j();
console.log(`${jobs.length} imagens geradas`);
