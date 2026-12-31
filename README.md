# Abdelrahman Magdy — Portfolio

Static portfolio and public CV for Abdelrahman Magdy, Media Performance Manager. HTML, CSS and JavaScript with no front-end framework or runtime dependencies.

## Local preview

Run `python3 -m http.server 8080 --directory public` from the repository root. Open http://localhost:8080/.

## Publishing

The production branch is `main`. Only files from `public/` are copied into the publish directory, `dist/`. The canonical address is https://abdelramanmagdy.me/.

Cloudflare Workers serves the generated files in `dist/`. The **Production · main** trigger runs `npm run deploy` after a push to `main`. The deployment command first runs `npm run check` to catch broken internal links, missing images, JS syntax errors and missing CV downloads. No preview branches deploy to this domain. The Worker name matches the package name. Both hostnames are managed in Cloudflare with a canonical HTTPS redirect that preserves query parameters.

The precheck script rebuilds the ignored `dist/` folder and fingerprints CSS and JavaScript filenames for returning visitors. The tests check the same files that deploy. Edit source files in `public/`.

## Direct links

- [Brands and clients](https://abdelramanmagdy.me/#brands)
- [ROSHN](https://abdelramanmagdy.me/#roshn-detail)
- [Vision Bank](https://abdelramanmagdy.me/#vision-bank-detail)

- [MCN / IPG](https://abdelramanmagdy.me/#mcn-detail)
- [dentsu](https://abdelramanmagdy.me/#dentsu-detail)
- [Riyadh Air](https://abdelramanmagdy.me/#riyadh-air-detail)
- [Al Othaim Holding](https://abdelramanmagdy.me/#al-othaim-detail)
- [Alinma Bank](https://abdelramanmagdy.me/#alinma-detail)
- [AROYA Cruises](https://abdelramanmagdy.me/#aroya-detail)

## Content

- The page and case studies are in `public/index.html`. Use the article ID as the hero slide’s data-case attribute. The grid is ordered independently.
- `public/styles.css` controls the layout. `public/site.js` adds the project carousel, case studies, navigation, clipboard action and local time.
- Replace `public/Abdelrahman-Magdy-CV.pdf` with a public copy when updating the CV. Omit private contact information.
- The images are original AI-generated editorial illustrations for this portfolio, not client-supplied campaign assets. The case studies describe paid media work. Do not publish internal workbooks, client budgets, personal identifiers or account access details.
- Font licenses are included alongside the self-hosted webfonts.

Check narrow and wide layouts, keyboard navigation, reduced motion, links, downloads and case navigation before publishing changes.
