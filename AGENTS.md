# AGENTS.md

## Cursor Cloud specific instructions

This repository is a **GitHub profile README** (the special `username/username` repo).
It contains a single `README.md` and no application code, dependency manifest,
tests, or build system.

- There is nothing to compile, lint, or test. "Development" means editing `README.md`.
- The "product" is how `README.md` renders on the GitHub profile page.
- To preview it locally with GitHub-accurate styling, use `grip` (installed by the
  update script):

  ```bash
  # from the repo root; opens a server rendering README.md
  ~/.local/bin/grip README.md 0.0.0.0:6419
  ```

  Then open `http://localhost:6419/`. `grip` uses GitHub's rendering API, so it
  needs outbound network access; without it the markdown still displays but with
  reduced styling.
