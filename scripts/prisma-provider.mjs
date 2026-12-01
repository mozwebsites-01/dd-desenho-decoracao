// Ajusta o provider do Prisma ao DATABASE_URL: postgres(ql):// → "postgresql", caso contrário "sqlite".
// Permite desenvolver localmente com SQLite e publicar com PostgreSQL sem editar o schema à mão.
import { readFileSync, writeFileSync } from "node:fs";
const url = process.env.DATABASE_URL ?? "";
const provider = /^postgres(ql)?:\/\//.test(url) ? "postgresql" : "sqlite";
const file = "prisma/schema.prisma";
const src = readFileSync(file, "utf8");
const out = src.replace(/(datasource db \{\s*provider\s*=\s*)"[^"]+"/, `$1"${provider}"`);
if (out !== src) writeFileSync(file, out);
console.log(`Prisma provider: ${provider}`);
