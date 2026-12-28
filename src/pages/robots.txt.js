// Search engines and AI assistants are both welcome to read and cite the site.
export const GET=({site})=>new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml',site)}\n`);
