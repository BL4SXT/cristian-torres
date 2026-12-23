# Cristian Torres — Web & process automation

A bilingual, static professional portfolio. The site describes two real projects (billing workflow and a lead-attribution pilot), a miniature invoice-validation prototype, and four working browser utilities, a readable HTML CV, and a fictional automotive service-intake design concept. Portfolio demos use fictional data and are not production integrations.

## Run
Serve the repository root from any static server, e.g. `python -m http.server 8080`, then visit `http://localhost:8080`. No build step, keys or backend are required. PDF.js is vendored under vendor/pdfjs/ with its Apache-2.0 license. All application routes are relative, compatible with GitHub Pages' repository subpath. CVs and font assets are retained from the existing site.

## Portfolio pages
- `cv.html`: bilingual readable CV and original PDF downloads.
- `service-intake.html`: fictional Motora design concept with structured, local request generation.

## Tools
- `ads-reader.html#sample`: rule-based advertising report, not an autonomous bidding decision.
- `invoice-collections.html#sample`: aging and draft follow-ups. Example contacts cannot be opened as messages; opening a real email/WhatsApp draft may pass data to that service.
- `lead-source-checker.html#sample`: missing fields, duplicates and attribution quality; `#utm` opens the URL builder.

- `pdf-reader.html`: local PDF text extraction, sample, TXT export, no OCR or table mapping.

CSV/TSV supports quoted values, UTF-8 BOM and delimited records. Invalid records are explained and excluded; missing numeric values do not become zero. Select the number/date format matching your export. Sample CSVs in `samples/` contain deliberate validation errors and no real contact data.

## Tests
Run `node --test tests/*.test.cjs` using Node.js. Utility tests plus script integration using a minimal DOM harness; the harness does not replace a real browser. See [release notes and review checklist](docs/PORTFOLIO_REVIEW.md) and [color rationale](docs/COLOR_AND_DESIGN.md).

## Deployment
Keep changes on the review branch until approved. Merge only after the owner approves the version and deploy using the existing GitHub Pages workflow. The public site and its routes are preserved until then.
