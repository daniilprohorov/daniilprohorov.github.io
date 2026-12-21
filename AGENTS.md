## Agent skills

### Issue tracker

Issues live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `CONTEXT.md` + `docs/adr/`. See `docs/agents/domain.md`.

### Site design

Main page (`index.html`) follows a web 1.0 / GeoCities concept: layout, widgets, colour rules (no yellow text on white, no decorative junk). See `docs/design.md` before changing the page.

### Car tier list

- `/car-tierlist/` is a standalone page. Ranking, search and drag-and-drop live in `car-tierlist/index.html`. PDF export lives in `car-tierlist/export-pdf.js`.
- For catalog updates, read [vehicle-links.md](car-tierlist/vehicle-links.md) for the Drom source links and generation rules, and [manufacturer-progress.md](car-tierlist/manufacturer-progress.md) for brand coverage. Update the brand's JSON in `car-tierlist/manufacturers/` and register new brands in `car-tierlist/manufacturers.json`.
- Keep car IDs (`brand/model/generation`) stable because browser rankings are saved by ID in `localStorage`. Group regional names for the same generation in `car-tierlist/regional-names.json` with the primary ID first.
- When adding a photo, record its source, author and license alongside the image URL where applicable. When testing the page locally, serve it over HTTP so it can fetch the catalog JSON.
