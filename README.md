# Vartamaan AI site

The public product site for Vartamaan AI, at https://vartamaanai.com. Plain HTML, CSS and JavaScript, with no libraries.

## Preview

```bash
cd site
python -m http.server 4431 --bind 127.0.0.1
```

## Publish

Every push to `main` goes live: GitHub Actions runs `npm run build`, which copies `site/` to `out/`, and sends `out/` to the Cloudflare Pages project `vartmaan-ai`.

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
