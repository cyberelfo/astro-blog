import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getImage } from "astro:assets";
import { getCollection } from "astro:content";
import siteData from "../data/siteData.json";
import { formatBlogPosts } from "../lib/utils";

const RSS_ITEM_LIMIT = 30;

function escapeXmlAttr(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

export async function GET(context: APIContext) {
    const site = context.site ?? new URL("https://www.cafeetv.com.br");
    const allPosts = await getCollection("blog");
    const publishedPosts = formatBlogPosts(allPosts, { limit: RSS_ITEM_LIMIT });

    const items = await Promise.all(
        publishedPosts.map(async (post) => {
            const imgMeta = post.data.image?.src;
            let mediaTag = "";

            if (imgMeta && typeof imgMeta === "object") {
                const targetFormat = imgMeta.format === "png" ? "png" : "jpeg";
                const optimized = await getImage({
                    src: imgMeta,
                    width: Math.min(imgMeta.width, 800),
                    format: targetFormat,
                });
                const imageUrl = new URL(optimized.src, site).toString();
                const imageType = targetFormat === "png" ? "image/png" : "image/jpeg";
                const width = optimized.attributes.width || imgMeta.width;
                const height = optimized.attributes.height || imgMeta.height;
                mediaTag = `<media:content url="${escapeXmlAttr(imageUrl)}" medium="image" type="${imageType}" width="${width}" height="${height}" />`;
            }

            return {
                title: post.data.title,
                pubDate: post.data.date,
                description: post.data.description,
                link: `/blog/${post.id}/`,
                ...(mediaTag ? { customData: mediaTag } : {}),
            };
        }),
    );

    return rss({
        title: siteData.title,
        description: siteData.description,
        site,
        xmlns: {
            media: "http://search.yahoo.com/mrss/",
        },
        customData: "<language>pt-br</language>",
        items,
    });
}
