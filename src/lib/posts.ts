import path from 'node:path';
import { readFile } from 'node:fs/promises';
import exifr from 'exifr';
import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

const files = import.meta.glob<ImageMetadata>('/src/content/posts/*/*.{jpg,jpeg,png,webp,JPG,JPEG}', { eager: true, import: 'default' });

async function readExif(key: string) {
  const d = await readFile(path.join(process.cwd(), key)).then((buf) => exifr.parse(buf, ['Model', 'LensModel', 'FocalLength', 'FNumber', 'ExposureTime', 'ISO'])).catch(() => null);
  if (!d) return '';
  const t = d.ExposureTime;
  return [
    d.Model, d.LensModel,
    d.FocalLength && `${Math.round(d.FocalLength)}mm`,
    d.FNumber && `f/${d.FNumber}`,
    t && (t < 1 ? `1/${Math.round(1 / t)}s` : `${t}s`),
    d.ISO && `ISO ${d.ISO}`,
  ].filter(Boolean).join(', ');
}

export async function getPhotos(post: CollectionEntry<'posts'>) {
  const dir = `/src/content/posts/${post.id}/`;
  const keys = Object.keys(files).filter((k) => k.startsWith(dir)).sort();
  return Promise.all(keys.map(async (k) => {
    const name = k.slice(dir.length);
    const meta = post.data.photos[name] ?? {};
    return { file: k, src: files[k], alt: meta.alt ?? meta.caption ?? post.data.title ?? '', caption: meta.caption, exif: meta.exif ?? await readExif(k) };
  }));
}

export const getType = (post: CollectionEntry<'posts'>, count: number) =>
  post.data.type ?? (post.body?.trim() ? 'story' : count > 1 ? 'series' : 'daily');

export const getPosts = async () =>
  (await getCollection('posts')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const tagSlug = (tag: string) =>
  tag.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
