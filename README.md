# Vartamaan AI site

The public product site for Vartamaan AI, at https://vartamaanai.com. Plain HTML, CSS and JavaScript, with no libraries.

## Preview

```bash
cd site
python -m http.server 4431 --bind 127.0.0.1
```

## Publish

```bash
npm run build
npx wrangler@4 pages deploy out --project-name vartmaan-ai --branch main
```

`npm run build` copies `site/` to `out/`. The Cloudflare Pages project is `vartmaan-ai`.

A push to `main` does not publish yet. Cloudflare also builds each push, but its saved build command is for the previous Next.js site and fails. To fix it, set the build command to `npm run build` and the output directory to `out` in the project's build settings. The GitHub Actions deploy step fails too.

## Layout

```text
site/index.html            home
site/<page>/index.html     how-it-works, features, security, faq, contact, privacy, photos
site/404.html              page not found
site/assets/site.css       shared type, colours, nav, footer and the home page
site/assets/pages.css      inner pages
site/assets/base.js        menu, contact form, footer drawing, role list (every page)
site/assets/site.js        home page only: opening, photo panels, sample desk
site/_redirects            addresses from the previous site
```

The nav and footer are repeated in each page, so change them in all of them. After changing a CSS or JS file, raise its `?v=` number in the pages: browsers keep assets for a week.

## Content rules

- Show only features that are live. Built-but-off features go under "Coming next".
- No customer names, logos, reporter names or phone numbers. All stories shown are samples.
- Photos are from Wikimedia Commons under CC BY and CC BY-SA. Keep `/photos/` up to date: the licences require it.
- Fonts: Albert Sans and Anek Devanagari (SIL Open Font License).
