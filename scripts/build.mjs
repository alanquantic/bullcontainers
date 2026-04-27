import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const sourceDir = path.join(projectRoot, 'site', 'bullcontainers.com');
const distDir = path.join(projectRoot, 'dist');

await fs.access(sourceDir);
await fs.rm(distDir, { recursive: true, force: true });
await fs.cp(sourceDir, distDir, { recursive: true });

console.log(`Production build copied to ${distDir}`);
