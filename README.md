# BRL-CAD Web

[![Zulip](https://img.shields.io/badge/chat-zulip-green.svg)](https://brlcad.zulipchat.com/)
[![Mailing list](https://img.shields.io/badge/join-mailing%20list-green.svg)](https://lists.sourceforge.net/lists/listinfo/brlcad-devel)

The website of the BRL-CAD open source solid modeling project: the home page, news, about, support, gallery, downloads, source code and documentation landing pages.

It is a [Next.js](https://nextjs.org/) site exported as static files. Generated documentation, release files and other archives are not part of this repository; they stay on brlcad.org and the pages link to them.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Setup and Run](#setup-and-run)
- [Lint](#lint)
- [Build and Deploy](#build-and-deploy)
<!-- - [Contribution](#contribution) -->
- [Learn More](#learn-more)

## Prerequisites
* [Git](https://git-scm.com/downloads)
* Node.js 26 or newer with npm. With [nvm](https://github.com/nvm-sh/nvm), run `nvm install` in the project folder to get the version from `.nvmrc`.

## Installation

```sh
git clone https://github.com/BRL-CAD/brl-cad-web.git
cd brl-cad-web
npm install
```

## Setup and Run
```sh
npm run dev
```

Then open `http://localhost:5000`.

## Lint
```sh
npm run lint
```

## Build and deploy
```sh
npm run build
```
On platforms without Turbopack support, such as FreeBSD, use `npx next build --webpack`.

This generates a static export in the `out` folder. To preview it locally run
```
npm start
```
and open `http://localhost:5000`.

The site is deployed as static files served by nginx in a FreeBSD jail managed with Bastille. See [bastille/README.md](bastille/README.md).

To serve the export from a subdirectory, set `BASE_PATH` when building, e.g. `BASE_PATH=/~user npm run build`.

## Gallery
The gallery page reads its pieces and render modes from `src/gallery.json`. Previews live in `src/assets/gallery/` (registered in its `index.ts`), and the recovered full-resolution originals and provenance notes live in `public/gallery/`.

To add a piece, add its entry to `src/gallery.json`, add a WebP preview named after its `id`, and register it in `src/assets/gallery/index.ts`. Keep the credit and source details: the captions link to them. Previews are generated from the BRL-CAD documentation sources with `tools/build-gallery.mjs` in [BRL-CAD/web](https://github.com/BRL-CAD/web), which also verifies the archived originals.

## Content
Page text lives in `src/i18n/locales/en.json`. Releases, with their news summaries and download files, are listed in `src/releases.json`: add a new release at the top and both the News and Download pages update.

<!-- ## Contribution
Please see [CONTRIBUTION.md](CONTRIBUTING.md) -->

## Learn More

To learn more about Next.js, take a look at the following resources:
- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
