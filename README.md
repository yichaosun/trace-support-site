# Trace Support Site

Static marketing, support, and privacy pages for the fully offline iOS version of Trace.

## Pages

- `/` — product overview
- `/support/` — technical support and contact
- `/privacy/` — privacy policy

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
