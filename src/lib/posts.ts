import { getCollection } from 'astro:content';

// Keep the route list, journal, homepage and feed in sync.
export async function publishedPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.workingDraft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
