import type { CollectionEntry } from "astro:content";
import siteData from "../data/siteData.json";
import { slugify } from "./utils";

interface JsonLDPost {
    post: CollectionEntry<"blog">["data"];
    type: "post";
    url: URL | string;
}

interface JsonLDWebsite {
    type: "website";
    url: URL | string;
    post?: undefined;
}

type JsonLDOptions = JsonLDPost | JsonLDWebsite;

const siteUrl = import.meta.env.SITE || "https://www.cafeetv.com.br";

export default function jsonLDGenerator({ type, post, url }: JsonLDOptions): string {
    if (type === "post" && post) {
        let videoObject: object | undefined;
        const embedUrl = post.youtube
            ? `https://www.youtube.com/embed/${post.youtube}`
            : post.vimeo
            ? `https://player.vimeo.com/video/${post.vimeo}`
            : undefined;

        if (embedUrl) {
            videoObject = {
                "@context": "https://schema.org",
                "@type": "VideoObject",
                name: post.title,
                description: post.description,
                thumbnailUrl: [new URL(post.image.src, siteUrl).toString()],
                uploadDate: post.date,
                embedUrl: embedUrl,
                ...(post.director ? { director: { "@type": "Person", name: post.director } } : {}),
                ...(post.author ? { author: { "@type": "Person", name: post.author } } : {}),
            };
        }

        const blogPosting = {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            mainEntityOfPage: {
                "@type": "WebPage",
                "@id": String(url),
            },
            headline: post.title,
            description: post.description,
            image: new URL(post.image.src, siteUrl).toString(),
            author: {
                "@type": "Person",
                name: post.author,
                url: new URL(`/author/${slugify(post.author)}`, siteUrl).toString(),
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
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbItems,
        };

        const scripts = [
            `<script type="application/ld+json">\n${JSON.stringify(blogPosting, null, 2)}\n</script>`,
            `<script type="application/ld+json">\n${JSON.stringify(breadcrumbList, null, 2)}\n</script>`,
        ];

        if (videoObject) {
            scripts.push(`<script type="application/ld+json">\n${JSON.stringify(videoObject, null, 2)}\n</script>`);
        }

        return scripts.join("\n");
    }

    return `<script type="application/ld+json">
${JSON.stringify(
    {
        "@context": "https://schema.org/",
        "@type": "WebSite",
        name: siteData.title,
        url: import.meta.env.SITE,
    },
    null,
    2,
)}
</script>`;
}
