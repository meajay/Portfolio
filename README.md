# Ajay Chauhan · Android portfolio

The site runs directly from `docs/` with no build step. To preview from the repository root with Node.js and npm, run `npx serve docs` and open the local address it prints.

- Edit the introduction, work, career history and contact links in `docs/index.html`.
- Project links point to the static case studies in `docs/projects/`. With JavaScript enabled they open a native dialog first. Its gallery reads numbered files from `docs/assets/images/apps/` using the Play package ID and one list item per screenshot.
- Keep `docs/CNAME` and the custom domain metadata in sync when changing hosts.
- DM Sans is distributed under the license in `docs/assets/fonts/LICENSE`.

The Android robot is reproduced or modified from work created and shared by Google and used according to terms described in the [Creative Commons 3.0 Attribution License](https://creativecommons.org/licenses/by/3.0/). The hero illustration is an AI-generated adaptation.

## 3D mascot

The model starts automatically. Drag horizontally or use the arrow keys to rotate it. A static fallback covers browsers without WebGL 2. The viewer uses WebGL 2 and respects reduced motion. Its compiled script is checked in for GitHub Pages. After editing the source, rebuild from the repo root with these commands.

    npm install --no-save --package-lock=false three@0.188.0 esbuild@0.28.2
    npx esbuild src/mascot.js --bundle --minify --outfile=docs/assets/js/mascot.min.js

The one-page PDF in docs/assets was prepared from the portfolio. Review and replace it when career details change.
