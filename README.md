# How a car works

A static website that explains every important part of a car in plain words, next to a 3D model you can turn and open. It has 9 topics, 43 section pages and 437 parts and types. Built with [Astro](https://astro.build) and [three.js](https://threejs.org). There is no server code and no database.

## Run it on your computer

You need Node.js 22.23.4 or newer.

```sh
npm install
npm run dev        # opens a local copy that updates as you edit
npm run build      # writes the finished site to dist/
npm run preview    # shows the finished site
```

## Put it online with Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages** and connect this GitHub repository.
2. If the form asks for a **build output directory** (Pages), choose the preset **Astro**, set the build command to `npm run build` and the output directory to `dist`. If it asks for a **deploy command** instead (Workers), use `npm run build` and `npx wrangler deploy`. Leave the root directory empty. No environment variables are needed.
3. When the first build is finished, open the project's domain settings and add `cars.dharmikjagodana.com`.
4. In [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), add the address and submit `https://cars.dharmikjagodana.com/sitemap-index.xml`.

Every push to `main` then updates the site.

Before launch, check Cloudflare's AI bot settings for the domain. If they block AI crawlers, assistants such as ChatGPT and Perplexity cannot read or cite the site.

## Change things

| What | Where |
| --- | --- |
| Name, address, description, author, dates | `src/site.config.mjs` |
| Text, questions and sources of each topic | `src/data/*.mjs` |
| Line drawings | `src/data/figures.mjs` |
| Pages and shared parts of the design | `src/pages`, `src/layouts`, `src/components` |
| Colours, type and layout | `src/styles/site.css` |
| 3D models of each topic | `src/scripts/parts-*.js`, `scene-cabin.js`, `engine.js`, `systems.js` |
| 3D models that stand on their own | `src/scripts/stand-*.js`, chosen in `stands.js` |
| Model files | `public/models/car.glb`, `public/models/parts/` |

When you change text, update the `updated` date in `src/site.config.mjs`. It feeds the pages, the sitemap and the structured data. After changing a 3D model, run `npm run build && npm run images && npm run build` to redraw the still pictures.

## Test

```sh
npx playwright install chromium   # once
npm run build
npm test                          # links, titles, layout at six widths, accessibility, controls
npm run lighthouse
```

## Credits

The car body is adapted from [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Colours, textures and logos were changed or removed, panels were cut apart, and all mechanical parts were added. The other cars, the cabin, the seats and some wheels come from 26 more models under CC BY 4.0, listed with their makers in `src/data/credits.mjs`, on the About page and in `public/licenses.txt`. Other licences are in `public/licenses.txt`. This project is not connected with any car maker.
