import path from 'node:path';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { getPosts, getPhotos } from '../../lib/posts';

export async function getStaticPaths() {
  const items = await Promise.all((await getPosts()).map(async (post) => ({ post, cover: (await getPhotos(post))[0] })));
  return items.filter((i) => i.cover).map(({ post, cover }) => ({ params: { id: post.id }, props: { file: cover.file } }));
}

export async function GET({ props }) {
  const image = await sharp(await readFile(path.join(process.cwd(), props.file)))
    .rotate()
    .resize(1200, 630, { fit: 'contain', background: '#141413' })
    .jpeg({ quality: 85 })
    .toBuffer();
  return new Response(image, { headers: { 'Content-Type': 'image/jpeg' } });
}
