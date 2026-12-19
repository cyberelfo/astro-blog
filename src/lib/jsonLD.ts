import type { CollectionEntry } from "astro:content";
import siteData from "../data/siteData.json";
import { slugify } from "./utils";

interface JsonLDPost {
    post: CollectionEntry<"blog">["data"];
    type: "post";
    url: URL | string;
    imageUrl?: string;
}

interface JsonLDWebsite {
    type: "website";
    url: URL | string;
    post?: undefined;
    imageUrl?: string;
}

type JsonLDOptions = JsonLDPost | JsonLDWebsite;

const siteUrl = import.meta.env.SITE || "https://www.cafeetv.com.br";

function safeJsonStringify(data: unknown): string {
    return JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
}

export default function jsonLDGenerator({ type, post, url, imageUrl }: JsonLDOptions): string {
    if (type === "post" && post) {
        const rawImageSrc = typeof post.image.src === "string" ? post.image.src : post.image.src.src;
        const resolvedImageUrl = imageUrl || new URL(rawImageSrc, siteUrl).toString();
        let videoObject: object | undefined;
        const embedUrl = post.youtube
            ? `https://www.youtube.com/embed/${post.youtube}`
            : post.vimeo
              ? `https://player.vimeo.com/video/${post.vimeo}`
              : undefined;

        if (embedUrl) {
            videoObject = {
                "@type": "VideoObject",
                name: post.title,
                description: post.description,
                thumbnailUrl: [resolvedImageUrl],
                uploadDate: post.date,
                embedUrl,
                ...(post.director ? { director: { "@type": "Person", name: post.director } } : {}),
                ...(post.author ? { author: { "@type": "Person", name: post.author } } : {}),
            };
        }

        const blogPosting = {
            "@type": "BlogPosting",
            mainEntityOfPage: {
                "@type": "WebPage",
                "@id": String(url),
            },
            headline: post.title,
            description: post.description,
            image: resolvedImageUrl,
            author: {
                "@type": "Person",
                name: post.author,
                url: new URL(`/author/${slugify(post.author)}/`, siteUrl).toString(),
            },
            datePublished: post.date,
            dateModified: post.date,
            ...(videoObject ? { video: videoObject } : {}),
        };

        // Build breadcrumb items: Home → Category (if present) → Post
        const breadcrumbItems: object[] = [
            {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: siteUrl,
            },
        ];
        if (post.category) {
            breadcrumbItems.push({
                "@type": "ListItem",
                position: 2,
                name: post.category,
                item: new URL(`/category/${slugify(post.category)}/`, siteUrl).toString(),
            });
            breadcrumbItems.push({
                "@type": "ListItem",
                position: 3,
                name: post.title,
                item: String(url),
            });
        } else {
            breadcrumbItems.push({
                "@type": "ListItem",
                position: 2,
                name: post.title,
                item: String(url),
            });
        }

        const breadcrumbList = {
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbItems,
        };

        const graphPayload = {
            "@context": "https://schema.org",
            "@graph": [blogPosting, breadcrumbList],
        };

        return `<script type="application/ld+json">\n${safeJsonStringify(graphPayload)}\n</script>`;
    }

    return `<script type="application/ld+json">
${safeJsonStringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteData.title,
    url: siteUrl,
})}
</script>`;
}
