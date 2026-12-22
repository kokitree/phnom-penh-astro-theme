// Astro can copy untouched originals into dist. Remove unused ones that carry GPS; fail if one is in use.
import { readdir, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import exifr from 'exifr';

const all = (await readdir('dist', { recursive: true })).map((f) => path.join('dist', f));
const pages = (await Promise.all(all.filter((f) => /\.(html|css|js|xml)$/.test(f)).map((f) => readFile(f, 'utf8')))).join('');

for (const file of all.filter((f) => /\.(jpe?g|png|webp|tiff?|heic|avif)$/i.test(f))) {
  const gps = await readFile(file).then((buf) => exifr.gps(buf)).catch(() => null);
  if (!gps) continue;
  if (pages.includes(path.basename(file))) {
    console.error(`GPS data would be published: ${file}`);
    process.exit(1);
  }
  await unlink(file);
  console.log(`Removed unused original with GPS data: ${file}`);
}
