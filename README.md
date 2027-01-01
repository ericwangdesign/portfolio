# ericwangdesign.com

My portfolio. Built with Astro and deployed on Vercel.

## Run it

```sh
npm install
npm run dev
```

`npm run build` makes the production site in `dist/`. Needs Node 22.12 or newer.

## Where things are

- `src/pages/`: the site's pages
- `src/content/journal/`: journal entries
- `public/cities/`, `public/water/`: standalone pieces, served as they are
- `scenes/`: studies for the home page

A new piece in `public/` also has to be listed in the sitemap in `astro.config.mjs`.
