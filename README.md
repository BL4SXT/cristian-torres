# Cristian Torres — Web & process automation

A bilingual, static professional portfolio. The site describes two real projects (billing workflow and a lead-attribution pilot), a miniature invoice-validation prototype, and three working browser utilities. Portfolio demos use fictional data and are not production integrations.

## Run
Serve the repository root from any static server, e.g. `python -m http.server 8080`, then visit `http://localhost:8080`. No build step, dependencies, keys or backend are required. All application routes are relative, compatible with GitHub Pages' repository subpath. CVs and font assets are retained from the existing site.

## Tools
- `ads-reader.html#sample`: rule-based advertising report, not an autonomous bidding decision.
- `invoice-collections.html#sample`: aging and draft follow-ups. Example contacts cannot be opened as messages; opening a real email/WhatsApp draft may pass data to that service.
- `lead-source-checker.html#sample`: missing fields, duplicates and attribution quality; `#utm` opens the URL builder.

CSV/TSV supports quoted values, UTF-8 BOM and delimited records. Invalid records are explained and excluded; missing numeric values do not become zero. Select the number/date format matching your export. Sample CSVs in `samples/` contain deliberate validation errors and no real contact data.

## Tests
Run `node --test tests/*.test.cjs` using Node.js. Utility tests plus script integration using a minimal DOM harness; the harness does not replace a real browser. See [release notes and review checklist](docs/PORTFOLIO_REVIEW.md).

## Deployment
Keep changes on the review branch until approved. Merge only after the owner approves the version and deploy using the existing GitHub Pages workflow. The public site and its routes are preserved until then.
