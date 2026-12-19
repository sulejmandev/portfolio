# Sulejman Alawashreh · Portfolio

A TanStack Start portfolio with React, TypeScript, Three.js and GSAP. The tour starts in Irbid, visits Amman during Experience and returns to Irbid for Projects and Contact. All six chapters share one reversible timeline.

## Run locally

Use Node.js 24.2+ and pnpm 12.10.1 from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Visit [the local site](http://127.0.0.1:5147/). Vite watches the React components, renderer and assets. A WebGL 2 browser is needed for the 3D tour.

| Command | Result |
| --- | --- |
| `pnpm build` | Prerenders the [web page](build/client/index.html) and builds the standalone [offline file](amman/Amman.html). |
| `pnpm build:offline` | Rebuilds just the local copies at `amman/Amman.html` and `build/index.html`. |
| `pnpm preview` | Serves the existing output on port 5147. Stop the development server first. |
| `pnpm check` | Builds the site and generates the Start route tree, checks import boundaries, TypeScript, lint and formatting, then runs unit and build tests. |
| `pnpm test:browser` | Rebuilds and exercises the site in Chromium. On a fresh machine install the browser once with `pnpm exec playwright install chromium`. |
| `pnpm format` | Formats active source, scripts, tests and configuration using Biome. |

The [hosting manifest](.openai/hosting.json) points to `build/client/`. For static hosting, serve that directory at the site root after `pnpm build`. The server output and offline copies stay outside the public directory. To open a file directly, use `amman/Amman.html`. All build outputs are ignored by Git. The build commands never publish the site.

## Deploy with Coolify

Connect [the GitHub repository](https://github.com/sulejmandev/portfolio) and use these settings for the [Dockerfile build pack](https://coolify.io/docs/applications/builds/dockerfile).

| Setting | Value |
| --- | --- |
| Branch | `dev` |
| Build Pack | `Dockerfile` |
| Base Directory | `/` |
| Dockerfile Location | `/Dockerfile` |
| Ports Exposes | `8080` |

Assign the domain to port 8080. The [Dockerfile](Dockerfile) runs the locked pnpm build in Node, then copies only the prerendered client into [Nginx](infrastructure/coolify/nginx.conf). The image serves HTTP as an unprivileged user. Coolify can terminate HTTPS at its proxy. This version needs no environment variables or database.

The image includes a [health check](https://coolify.io/docs/knowledge-base/health-checks) on `GET /`. Leave the dashboard override off to use it. If you configure a separate HTTP check, use port `8080`, path `/` and expected status `200`.

### Verify the container locally

```sh
docker build -t sulejman-portfolio:dev .
docker run --rm -p 127.0.0.1:8080:8080 sulejman-portfolio:dev
```

Open [the container](http://127.0.0.1:8080/). To run the browser suite against it, first generate the offline companion with `pnpm build:offline`, then set `PORTFOLIO_TEST_PORT=8080` in your shell and run `node --test tests/browser/*.test.mjs`.

## Where to edit

| Change | Start here |
| --- | --- |
| Companies, labels and map anchors | [Experience data](src/content/experience.ts) |
| Skills and technologies | [Skill data](src/content/skills.ts) |
| Project copy, IDs, storefronts and screen actions | [Project data](src/content/projects.ts) |
| Contact text and flight stops | [React form](src/features/contact/ContactPanel.tsx) and [delivery data](src/content/delivery.ts) |
| HTML, typography and responsive layouts | [Portfolio](src/app/Portfolio.tsx), [header and controls](src/app/Chrome.tsx), [base styles](src/styles/base.css) and [contact styles](src/styles/contact.css) |
| Document, router and page | [Root document](src/routes/__root.tsx), [router](src/router.tsx) and [index route](src/routes/index.tsx) |
| Camera, animation and controls | [Architecture guide](docs/architecture.md) |
| CV, map data, brain surface, fonts and credits | [Asset guide](docs/assets.md) |

Four employers are sample data. GoldenTik marks a location. The delivery animation simulates a server and database. The email action opens a local draft for the visitor to send.

## Earlier versions

[The archive](archive/README.md) preserves the working tree from before the reorganization, including the earlier pixel-art prototype and experimental scenes. The tracked `dist/` directory contains the original v5 site. Neither directory is imported or served by this application.
