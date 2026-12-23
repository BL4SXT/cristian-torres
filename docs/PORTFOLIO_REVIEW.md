# Portfolio release candidate — review notes

## Scope and decisions
- Replaced the original homepage layout with an editorial systems-oriented design using the repository's existing fonts and a constrained ink/blue/green palette. Reordered content around selected work and live evidence, rather than seven career branches.
- Preserved two actual projects, three browser tools, their direct routes, both CV files, and bilingual navigation. Added a rule-based demo invoice with editable values and an explicit invalid-input mode. No real integration is asserted for the demo.
- Credits billing coordination and interface work to Cristian, implementation to the technical team. The 80% reduction in the CV is not featured on the new page because the supporting measurement has not been verified. The original CV PDFs remain unchanged, including their reported figures and dates. Confirm CV accuracy before publishing.
- Shared visual stylesheet for the tools; language preference persists between pages. Tables have scrollable containers, visible percentage values and named inputs; privacy notes identify contact-link transfer risks. Tool examples are fictional. No messages are sent by the site itself.

## Validation performed
- Node test command: `node --test tests/*.test.cjs`, 18/18 passed.
- Inline script syntax checked; local HTML links and IDs checked; both original PDFs and WOFF2 files verified by file format.
- Real browser: desktop homepage in EN and ES; invalid invoice → blocked, reset → validate, 595,000 COP total; tools catalogue, all three embedded sample datasets, language persistence; UTM generation replaced existing source, preserved ref parameter, macros and #form fragment.
- Responsive reflow: iframe-based narrow desktop-browser viewports (nominal 320, 390 and 768 px, measured client widths 305, 375, 753 due scrollbar); no page-level horizontal overflow in these homepage views. Not equivalent to physical mobile device testing.
- After inspection: shortened Spanish headline; revised chart bars to include text percentages; softened reminder language and clarified gross vs unique leads. Final compact nav link and other polish are covered by static/script tests.
- File chooser test using a synthetic ads CSV was interrupted by the browser transport closing. Download worked; interactive re-upload/export not confirmed. Script-level tests exercised these parsing paths. No claim of full browser E2E coverage.

## Remaining release risks and limitations
- No independent multi-user recruiter test, physical mobile or cross-browser verification, complete WCAG 2.2 AA conformance audit, axe scan, or field/lab Core Web Vitals measurements. Do not claim certification or performance scores.
- Original CV includes claims and current employment dates that the owner should verify before publication. Cases and diagrams are based on portfolio/CV, not independently verified company data.
- Tools are local static demos, not production automation backends. CSV locale, date-only formats and supported status terms are intentional constraints. Real data must be reviewed before use.
- Verify final public Pages routes and CV links immediately after an approved merge. For rollback, revert the release merge; do not force-push or delete branch history.

## Editorial revision
Revised EN/ES headings and descriptions for precision, natural phrasing and consistent terminology. Eliminated repeated “interactive” in the invoice demo, shortened generic pitches, and aligned catalogue names with tool names. No result claims were added.

## PDF, CV and portfolio concept revision
- Added bilingual HTML CV with explicit downloads of the existing PDFs and print support. Original PDFs are unchanged; their present-tense employment and reported percentage require owner review.
- Added a local PDF.js 5.6.205 legacy-build text extraction tool. Text-only digital PDFs, 15 MB/50-page/1-million-character limits. Sample is fictional; no OCR or PDF-table-to-CSV automation, encrypted documents unsupported. The sample, original ES CV and original EN CV passed actual extraction through PDF.js in Node using Canvas DOM polyfills. Invalid and oversized cases rejected. Browser sample extraction verified on the local site preview. Actual user file chooser and downloads were not independently verified in the browser; direct PDF byte format and engine extraction tested.
- Added Motora, a fictional service-intake concept developed with AI assistance, with bilingual local request generation; no booking, payment, or backend. Contrast token checks and input tests pass. See COLOR_AND_DESIGN.md for academic sources and measured contrast.
- Updated local link validation for the new CV, reader and concept. 21/21 automated Node tests passed. Local browser inspected CV, PDF reader and Motora visually; the Motora request flow preserved inputs on edit and showed the correct selected vehicle and notes. Full cross-browser/mobile-device testing, actual recruitment outcomes, OCR and production integrations are outside this release.

## Differentiation and quality audit — 2026-12-22
- The previous headline could describe almost any developer. Reframed around the intersection of web design and business logic; the first screen now names billing, payment follow-up and attribution, with direct links to specific projects and the academic recognition.
- Replaced the arithmetic-only hero with a working reconciliation control: expected and recorded totals, signed difference, mismatch, invalid input, and reset. It checks local amounts using an illustrative tax rate, not legal compliance or electronic invoice issuance.
- Replaced the generic proof strip with direct case links, reduced vertical spacing, and alternated the second case's visual order on desktop. Kept the editorial typography, restrained ink/cream/blue hierarchy and predictable navigation. The interface is functional rather than decorated with generated stock visuals.
- Fixed imported-file provenance in the three CSV tools: status identifies whether a sample or an imported file is active, and Meta Ads sample summaries no longer misidentify the data as the visitor's export. No business outcome or client use was invented.
- 22/22 Node tests passed, covering the new match/shortfall/surplus and invalid recorded total, sample/import labels and summary provenance, prior CSV edge cases, and local routes. Browser checks: displayed mismatch (-10,000 COP) then correct reconciliation, both languages, and Meta Ads sample summary (731,000 COP / 38 leads / CPL 19,237 COP). Final homepage inspected at desktop size; all eight public HTML routes had equal document client and scroll widths at effective 305 CSS px; homepage also passed 375 and 753 CSS px. Tables may scroll inside their containers. These are iframe checks, not physical-device or full WCAG audits.
- Assessment rationale: NN/g hiring research stresses design process and work samples; Lindgaard et al. (2006), DOI 10.1080/01449290500330448, studies rapid visual appeal judgments, not hiring decisions; WCAG 2.2 SC 1.4.10 and 1.4.3 inform responsive reflow and readable contrast. Primary palette pair checks pass 4.5:1; complete accessibility certification is not claimed.
- Remaining weaknesses: anonymized screenshots or other permission-cleared artifacts of the actual company workflows would make the cases substantially more persuasive; the original CV dates/percentage and claimed academic recognition should be checked against the owner's records. No independent recruiter evaluation, production deployment evidence for the local tools, physical device/browser matrix, or independent field-performance audit was completed. The live public GitHub Pages site is not replaced without approval.
