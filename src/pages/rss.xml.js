import rss from '@astrojs/rss';
import { site } from '../config';
import { getPosts, formatDate } from '../lib/posts';

export async function GET(context) {
  return rss({
    title: site.name,
    description: `Photographs by ${site.name}`,
    site: context.site,
    items: (await getPosts()).map((post) => ({
      title: post.data.title ?? formatDate(post.data.date),
      description: post.data.excerpt,
      pubDate: post.data.date,
      link: `/posts/${post.id}/`,
    })),
  });
}
