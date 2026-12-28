# POS Click 16.0.0 — verification

Changes are restricted to branding, app/module/asset/API namespace references,
workspace name, package metadata, translation strings, and default light-theme
accent. Existing ERPNext DocType names, fields, POS Profile logic, pricing,
stock, tax, payment, invoice, offline storage, sync and print logic remain.
The new before_install guard prevents installation alongside posawesome.

Files/areas changed:
- Python package posclick and nested POSClick module: renamed package/imports,
  hook and patch module paths, JS API method paths, and module references.
- Workspace, page titles, Frappe app-screen identity and visual logo.
- Frontend entrypoint, Vite manifest/loader/service-worker asset paths,
  translations, config/branding.ts, original theme accent tokens.
- Electron package ID, application title, icon, and protocol.
- package.json, pyproject.toml, installation documentation, and tests.

Validation:
- Compared 58 Python test modules independently against the original ZIP.
  Both original and adaptation passed 36 modules; the same 22 modules
  failed or were blocked (including Frappe-dependent tests and upstream
  workspace tests expecting old after_migrate hooks). No new failing modules.
  272 tests were counted by unittest in each tree, including blocked/failing.
- Branding contract tests (3), build-artifact verification tests (2),
  POS Profile JavaScript form tests (2), and Electron config smoke check passed.
- All Python files parsed/compiled, JSON parsed, package metadata and registered
  patch file paths checked; static identity checker passed.
- Full frontend build/lint could NOT execute: Yarn and ESLint dependencies
  are not installed in this environment. No live Frappe site was available.
  Run bench build and integration tests on a staging v16 site before production.
- No database migration from posawesome was attempted. Do not co-install.

Suggested Git commit:
chore: rebrand POS v16 as POS Click and rename app namespace
