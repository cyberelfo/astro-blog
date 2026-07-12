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
        return `<script type="application/ld+json">
${JSON.stringify(
    {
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
    },
    null,
    2,
)}
</script>`;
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
