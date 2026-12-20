# Trace Support Site

Static marketing, support, and privacy pages for the fully offline iOS / iPadOS version of **Trace (日迹)**.

## Pages

- `/` — English product overview
- `/support/` — English technical support, FAQs, and contact
- `/privacy/` — English privacy policy
- `/zh/` — Chinese product overview
- `/zh/support/` — Chinese technical support, FAQs, and contact
- `/zh/privacy/` — Chinese privacy policy

Every page links to its matching Chinese or English version with no cookies, analytics, or automatic redirects. Supports automatic Light / Dark appearance (`prefers-color-scheme`) with an optional client-side theme toggle.

## Local preview

Run a static HTTP server from the repository root:

```sh
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

Run the link, structure, and content checks with:

```sh
npm test
```

## Deployment

Pushes to `main` deploy automatically through `.github/workflows/pages.yml` via GitHub Actions.
