# Matrix Calculator Release Checklist

Use this checklist for a public Cloudflare Pages release. Local results below are recorded; live checks remain pending until an actual production HTTPS origin is configured. Do not use an example or placeholder hostname as the release domain.

## Completed locally

- [x] Phase 21 implementation and registry-derived assistance/example coverage (42 registered algorithms).
- [x] Unit tests: `npm test -- --run` — 189 passed across 26 files.
- [x] Lint: `npm run lint` — passed.
- [x] Production build: `npm run build` — passed. Main JavaScript 507.85 kB raw / 156.24 kB gzip; SVD worker 43.25 kB.
- [x] Full development Chromium suite — 104 passed, 2 production-only tests skipped.
- [x] Production-preview Chromium suite — 105 passed, 1 development-only performance test skipped.
- [x] Representative Firefox and WebKit tests — 1 passed in each.
- [x] Desktop/mobile viewport, both themes, keyboard flows, overwrite dialogs, exact and symbolic inputs, exports, workspace persistence, production direct routes, and same-origin worker flow passed in automated browser checks.
- [x] Repository deployment settings reviewed: Node.js `.nvmrc` is 22.12.0; build command is `npm run build`; output directory is `dist`; Cloudflare Pages `_headers` and nested asset 404 fallback are present.
- [x] No temporary `console.debug` instrumentation or secret-like literals were found in reviewed app/config files. Existing untracked `artifacts/` contains Phase 16 export samples and Playwright screenshots; it is not copied into `dist`. Leave it untouched unless its owner confirms removal.

## Manual accessibility checks — pending

- [ ] Set actual desktop browser zoom to 200% and review representative matrix, vector, systems, symbolic, decomposition, and Learning Center pages. Viewport-width emulation is not a substitute.
- [ ] Use a screen reader to review headings/landmarks, labels and errors, symbol/template buttons, autocomplete announcements and keyboard selection, result announcements, and Learning Center links.
- [ ] Check focus visibility and focus restoration after autocomplete/template insertion and after overwrite dialogs.

The Computer Use runtime was unavailable during local preparation, and no screen reader was exposed. Axe checks passed on their scoped dashboard and addition-calculator pages in both themes; they do not complete these manual checks.

## Cloudflare Pages project configuration — pending live setup

- [ ] Connect the intended repository and production branch in Cloudflare Pages.
- [ ] Set **Build command** to `npm run build` and **Build output directory** to `dist`.
- [ ] Use Node.js 22.12.0 from `.nvmrc` (or a compatible Node 22 release).
- [ ] Set `VITE_SITE_URL` to the actual HTTPS origin only, such as the chosen Pages hostname or verified custom origin. Do not include a path, credentials, query, or fragment. This value is embedded in public HTML/JS; never place secrets in it.
- [ ] Build the deployment and verify `dist/sitemap.xml` contains absolute URLs for public calculator and lesson routes, and `dist/robots.txt` has the matching sitemap URL. The local build currently omits the sitemap because no production domain is configured.
- [ ] Verify `/workspace`, `/history`, and `/saved-matrices` are absent from the sitemap and remain `noindex, nofollow`; confirm their `robots.txt` disallow rules.

## Live production verification — pending deployment

Use the actual HTTPS origin and deployed hashed asset URLs. Do not treat Vite preview as proof of Cloudflare edge behavior.

- [ ] Check response headers on `/`, a nested app route, `/robots.txt`, `/sitemap.xml`, and a hashed `/assets/*.js` file. Confirm the deployed CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, frame protection, and Permissions Policy match `public/_headers`.
- [ ] Confirm HTML revalidates (`Cache-Control: no-cache`), hashed assets use long-lived immutable caching, and sitemap/robots use the documented one-hour cache.
- [ ] Open and refresh representative direct routes: `/determinant`, `/systems`, `/symbolic`, `/decomposition/svd`, `/learn/<valid-lesson>`, and `/workspace`. Confirm the app shell loads, client route renders, and no assets fail.
- [ ] Run production smoke tests against the deployed origin: calculator operation, exact rational system, symbolic expression, local workspace save/restore, export, lazy-loaded route, and SVD worker. Confirm calculation/worker requests stay same-origin.
- [ ] Inspect browser console and network for CSP violations, missing assets, unexpected origins, or stale chunk errors.
- [ ] Check the deployed 404 behavior for a missing hashed asset and a missing application route; the app displays its client 404 for unknown routes while missing assets remain a static 404.
- [ ] After confirming canonical tags and sitemap URLs use the actual origin, verify the sitemap is reachable and submit it to the chosen search-engine webmaster tools after ownership verification.

## Rollback

- [ ] Record the last known-good Cloudflare Pages deployment identifier before changing the production alias.
- [ ] If production smoke checks fail, restore the previous successful deployment through the Pages deployment rollback controls; then re-run direct-route and asset checks.
- [ ] Do not delete the failed deployment or its logs until the issue is understood. Keep the rollback decision and deployment identifiers in the release record.

## Release decision

Current status: **READY WITH DOCUMENTED LIMITATIONS** for continued staging review. Public release remains pending actual 200% zoom/screen-reader review, actual domain configuration, live header and route checks, and sitemap verification. This checklist does not authorize deployment.

## GitHub repository preparation

- [x] `main` tracks the configured `origin/main`. It was synchronized at first inspection; a local release-preparation commit is now ahead and pending push. GitHub reports the remote is **public**.
- [x] Existing `.gitignore` covers dependencies, build output, local environments, temporary files, test caches, Playwright output, editor files, and OS files. `.env.example` is a blank placeholder template and is allowed by the ignore rules.
- [x] Preserved `artifacts/` (36 Phase 16 sample exports, screenshots, and fixtures). It is not ignored; review its contents before staging. Vite does not copy it to `dist/`.
- [x] Pattern-based secret scan of tracked files, working files, and available history found no matches. `npm audit` reported zero vulnerabilities.
- [x] Owner confirmed the existing MIT license attribution and current commit author metadata are correct for publication.
- [ ] Choose whether to make the existing GitHub repository private or explicitly approve publishing these changes to the currently public repository. No visibility change or push has occurred.
- [ ] Before pushing `main`, check whether a Cloudflare Pages project is already connected to this repository. A push can trigger an automatic production deployment; obtain explicit deployment authorization before any push that would deploy.
- [ ] Review all existing modified and untracked files, especially `artifacts/`, before staging. Only stage the intended project state.
- [x] Owner explicitly authorized creating a commit and pushing `main`; local commit preparation is authorized.
- [ ] Push only after repository visibility/publication scope is confirmed. Verify the CI run in GitHub Actions.

### Publishing command template

Replace `<OWNER>` and `<REPOSITORY>` with the real values after creating an empty private repository. Do not run the staging/commit commands until the file review above is complete.

```powershell
git status --short --branch
git diff --check
git diff --stat
git diff
git ls-files --others --exclude-standard
# Review artifacts/ individually before deciding whether they belong in the repository.
git add -A
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "Prepare Matrix Calculator for GitHub"
git remote add origin https://github.com/<OWNER>/<REPOSITORY>.git
git remote -v
git push -u origin main
gh run list --repo <OWNER>/<REPOSITORY> --branch main
gh run watch <RUN_ID> --repo <OWNER>/<REPOSITORY>
```

The configured `origin` is already present and `main` is synchronized with `origin/main`; GitHub reports it is public. Inspect `git remote -v`. Do not push the prepared commit until the owner decides whether to keep this public visibility or make the repository private. GitHub Actions verification requires GitHub CLI authentication or the repository Actions page.

## Cloudflare Pages staging setup — pending

- [ ] Connect the confirmed GitHub repository to a Pages project and set production branch `main`, framework React/Vite, build command `npm run build`, output `dist`, and Node.js `22.12.0`. No backend, database, or server-side compute binding is required.
- [ ] First test on a non-production branch/PR preview. Cloudflare preview deployments are public by default; enable the Pages preview access policy before sharing them. Cloudflare also marks preview deployment responses `X-Robots-Tag: noindex` by default; verify the header on the actual preview URL. This does not automatically protect the stable `*.pages.dev` project domain.
- [ ] Set `VITE_SITE_URL` separately for each build environment to that environment's actual approved HTTPS origin. Use the preview origin for staging canonical/OG/JSON-LD and sitemap checks, and the approved production origin for production. Never invent the origin or put secrets in this public build variable.
- [ ] Verify generated sitemap/robots and canonical/OG/structured-data URLs on staging; confirm workspace/history/saved matrices are excluded and noindexed. Promote `main` only after staging checks pass. No deployment URL currently exists.
- [ ] Confirm HTTPS and automatic certificate status in Pages after deployment. Do not purchase a domain, select paid services, or change DNS without authorization.
