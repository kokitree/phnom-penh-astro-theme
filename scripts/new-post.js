// npm run new -- <folder of JPEGs> [--title "Night market"]
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import exifr from 'exifr';
import sharp from 'sharp';

const { values, positionals: [source] } = parseArgs({ allowPositionals: true, options: { title: { type: 'string' } } });
const stop = (message) => { console.error(message); process.exit(1); };
if (!source) stop('Usage: npm run new -- <folder of JPEGs> [--title "Night market"]');

const names = (await readdir(source)).filter((n) => /\.jpe?g$/i.test(n) && !n.startsWith('.'));
if (!names.length) stop(`No JPEGs found in ${source}`);

const shots = await Promise.all(names.map(async (name) => {
  const buf = await readFile(path.join(source, name));
  const exif = (await exifr.parse(buf).catch(() => null)) ?? {};
  return { name, buf, exif, taken: exif.DateTimeOriginal };
}));
// capture order, then file name
shots.sort((a, b) => (a.taken ?? 0) - (b.taken ?? 0) || a.name.localeCompare(b.name, undefined, { numeric: true }));

const day = shots.find((s) => s.taken)?.taken ?? new Date();
const date = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const slug = (values.title ?? path.basename(path.resolve(source))).normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'post';
const dir = path.join('src/content/posts', `${date}-${slug}`);
await mkdir(dir).catch(() => stop(`${dir} already exists. Use another --title.`));

const files = [];
for (const [i, { buf, exif }] of shots.entries()) {
  const file = `${String(i + 1).padStart(String(shots.length).length + 1, '0').slice(-Math.max(2, String(shots.length).length))}.jpg`;
  // Only camera settings are written back, so location and other private tags are dropped.
  const keep = {
    IFD0: exif.Model ? { Model: exif.Model } : {},
    IFD2: Object.fromEntries(Object.entries({
      LensModel: exif.LensModel,
      FocalLength: exif.FocalLength && `${Math.round(exif.FocalLength * 10)}/10`,
      FNumber: exif.FNumber && `${Math.round(exif.FNumber * 10)}/10`,
      ExposureTime: exif.ExposureTime && (exif.ExposureTime < 1 ? `1/${Math.round(1 / exif.ExposureTime)}` : `${Math.round(exif.ExposureTime * 10)}/10`),
      ISOSpeedRatings: exif.ISO && String(exif.ISO),
    }).filter(([, v]) => v)),
  };
  await sharp(buf).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true })
    .keepIccProfile().withExif(keep).jpeg({ quality: 88 }).toFile(path.join(dir, file));
  files.push(file);
}

await writeFile(path.join(dir, 'index.md'), [
  '---',
  `date: ${date}`,
  values.title ? `title: ${JSON.stringify(values.title)}` : '# title:',
  '# tags: [street, travel]',
  '# To add captions, remove the # from the lines you want:',
  '# photos:',
  ...files.map((f) => `#   "${f}": { caption: "", alt: "" }`),
  '---',
  '',
].join('\n'));
console.log(`Created ${dir} with ${files.length} photo(s).`);
