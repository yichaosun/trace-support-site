# Trace Support Site

Static marketing, support, and privacy pages for the fully offline iOS version of Trace.

## Pages

- `/` — Chinese product overview
- `/support/` — Chinese technical support and contact
- `/privacy/` — Chinese privacy policy
- `/en/` — English product overview
- `/en/support/` — English technical support and contact
- `/en/privacy/` — English privacy policy

Every page links to its matching Chinese or English version without JavaScript, cookies, or automatic redirects.

## Local preview

Run a static HTTP server from the repository root, for example:

```sh
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

Run the link and content checks with:

```sh
npm test
```

## Deployment

Pushes to `main` deploy automatically through `.github/workflows/pages.yml` after GitHub Pages is configured to use GitHub Actions.
