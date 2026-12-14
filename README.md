# novemberborn.net

Behind the scenes of https://novemberborn.net/.

## Development

Node.js and pnpm versions are declared in `devEngines` in `package.json`; [mise](https://mise.jdx.dev/) reads them (see `mise.toml`).

Cloudflare Pages' v3 build image doesn't read `devEngines`. Keep these build environment variables in sync with `package.json`:

- `NODE_VERSION`
- `PNPM_VERSION`

The build command is `pnpm run build` and the output directory is `public`.
