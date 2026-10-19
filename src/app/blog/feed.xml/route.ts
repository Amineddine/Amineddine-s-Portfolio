// RSS 2.0 feed at /blog/feed.xml — full post HTML in <content:encoded>, so
// dev.to's "Publishing to DEV Community from RSS" can import posts with the
// canonical URL pointing back here.
import { getPosts } from "@/lib/blog";
import { PERSON, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// site-relative src/href → absolute, so images and links survive syndication
const absolutize = (html: string) => html.replace(/(src|href)="\/(?!\/)/g, `$1="${SITE_URL}/`);

const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

export function GET() {
  const posts = getPosts();
  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.slug}`;
      return [
        "    <item>",
        `      <title>${esc(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>`,
        `      <dc:creator>${esc(PERSON.name)}</dc:creator>`,
        ...post.tags.map((tag) => `      <category>${esc(tag)}</category>`),
        `      <description>${esc(post.description)}</description>`,
        `      <content:encoded>${cdata(absolutize(post.html))}</content:encoded>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(`${PERSON.name} — Blog`)}</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/blog/feed.xml" rel="self" type="application/rss+xml" />
    <description>Long-form write-ups on the work: how it's built, what it measured, and what didn't work.</description>
    <language>en</language>
${posts.length ? `    <lastBuildDate>${new Date(`${posts[0].updated ?? posts[0].date}T00:00:00Z`).toUTCString()}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
