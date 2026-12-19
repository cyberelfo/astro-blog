import fs from "node:fs";
import path from "node:path";
import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import siteData from "../data/siteData.json";
import { formatBlogPosts } from "../lib/utils";

const RSS_ITEM_LIMIT = 30;

function getPublicFileSize(relativeSrc) {
    if (!relativeSrc || !relativeSrc.startsWith("/")) return 0;
    try {
        const filePath = path.join(process.cwd(), "public", relativeSrc);
        return fs.statSync(filePath).size;
    } catch {
        return 0;
    }
}

export async function GET(context) {
    const allPosts = await getCollection("blog");
    const publishedPosts = formatBlogPosts(allPosts, { limit: RSS_ITEM_LIMIT });

    return rss({
        title: siteData.title,
        description: siteData.description,
        site: context.site,
        customData: "<language>pt-br</language>",
        items: publishedPosts.map((post) => {
            const imageSrc = post.data.image?.src;
            const imageUrl = imageSrc ? new URL(imageSrc, context.site).toString() : null;
            const imageLength = imageSrc ? getPublicFileSize(imageSrc) : 0;
            const ext = imageSrc?.split(".").pop()?.toLowerCase();
            const imageType =
                ext === "png"
                    ? "image/png"
                    : ext === "webp"
                      ? "image/webp"
                      : ext === "gif"
                        ? "image/gif"
                        : "image/jpeg";

            return {
                title: post.data.title,
                pubDate: post.data.date,
                description: post.data.description,
                link: `/blog/${post.id}/`,
                ...(imageUrl &&
                    imageLength > 0 && {
                        enclosure: {
                            url: imageUrl,
                            length: imageLength,
                            type: imageType,
                        },
                    }),
            };
        }),
    });
}
