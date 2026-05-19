# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single-page "Future Me — Letters to Tomorrow" web app. The user composes a letter, picks an unlock date, and the letter is sealed until that timestamp passes. Everything runs in the browser; there is no backend.

## How to run

No build, no dependencies, no package manager. Open `index.html` directly, or serve the folder with any static server, e.g.:

```powershell
python -m http.server 8000
# then visit http://localhost:8000
```

There are no tests, lint config, or CI in this repo.

## Architecture

Three files, no framework:

- `index.html` — full DOM up front (hero, compose form, archive list, reveal overlay, toast). Letter cards are the only nodes injected at runtime.
- `script.js` — one IIFE; all state is private to the closure. No modules, no exports.
- `style.css` — design tokens as CSS custom properties under `:root` and `[data-theme="light"]`; the theme is switched by setting `data-theme` on `<html>`.

### State & persistence

- `letters` array lives in the IIFE closure and is mirrored to `localStorage` under `future-me:letters:v1`. Theme persists under `future-me:theme`.
- Letter shape: `{ id, name, message, createdAt, unlockAt }` where the timestamps are millisecond epochs and `id` is `L-<base36 ts>-<random>`.
- Bump the storage key (`...:v1`) if you change the letter shape — there is no migration code.

### The countdown loop is the hot path

`startCountdownLoop()` runs `updateCountdowns()` every 1s. It does **not** re-render the list — it mutates `data-u="d|h|m|s"` cells and the progress fill in place, and flips a card to its "unlocked" state when `remaining <= 0`. A full `renderLetters()` only happens on submit, delete, or filter change. Preserve this split when adding card features; rebuilding `innerHTML` on the tick will trash any animations and DOM state.

### Security note on rendering

`renderLetters()` builds card HTML via template strings and assigns to `innerHTML`. User-supplied `name` is passed through `escapeHTML()`; the `message` is never put into `innerHTML` — it is set via `textContent` inside `openLetter()`. If you add any new user-controlled field to the card template, route it through `escapeHTML()` the same way.

## Conventions

- Vanilla JS only. Don't introduce a framework, bundler, or npm dependency without explicit ask — the "no accounts, no servers, no build" property is part of the product.
- Colors, spacing, and shadows come from CSS custom properties. Add new tokens to both the `:root` and `[data-theme="light"]` blocks rather than hardcoding values in component rules.
- DOM lookups are cached once into the `els` object in `script.js`; new persistent elements should be added there rather than re-queried.

# Git Conventions

## Branching

```
feature/add-job-filter-sidebar      # New features
fix/employer-route-redirect-loop    # Bug fixes
docs/update-readme                  # Documentation only
chore/upgrade-dependencies          # Tooling & dependencies
refractor/simplify-auth-context     # Code refactoring 
style/mobile-job-card-spacing       # Visual/style changes
```

* Branch off main for all new work 
* Keep branches short-lived; open PR when ready
* Delete branches after merging 

## Commit Messages 

```
feat: add saved jobs count to navbar 
fix: correct role guard on employer routes
docs: update README with localStorage keys
chore: upgrade react-router to v7.8
refactor: extract job card into reusable component
style: fix spacing on mobile job list
```

* Use present tense, lowercase, no period at the end 
* Keep the subject line under 72 characters 
* Add a body for non-obvious changes 

## Pull Requests
* PR title should match the commit message format 
* Include a summary and test plan in the PR description 
* Target main as the base branch
