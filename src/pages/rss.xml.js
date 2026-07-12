import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import siteData from '../data/siteData.json';
import { formatBlogPosts } from '../lib/utils';

export async function GET(context) {
    const allPosts = await getCollection('blog');
    const publishedPosts = formatBlogPosts(allPosts);
    return rss({
        title: siteData.title,
        description: siteData.description,
        site: context.site,
        customData: '<language>pt-br</language>',
        items: publishedPosts.map((post) => {
            const imageSrc = post.data.image?.src;
            const imageUrl = imageSrc ? new URL(imageSrc, context.site).toString() : null;
            const ext = imageSrc?.split('.').pop()?.toLowerCase();
            const imageType =
                ext === 'png' ? 'image/png'
                : ext === 'webp' ? 'image/webp'
                : ext === 'gif' ? 'image/gif'
                : 'image/jpeg';

            return {
                title: post.data.title,
                pubDate: post.data.date,
                description: post.data.description,
                link: `/blog/${post.id}/`,
                ...(imageUrl && {
                    enclosure: {
                        url: imageUrl,
                        length: 0,
                        type: imageType,
                    },
                }),
            };
        }),
    });
}