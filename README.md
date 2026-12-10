# www.rowinbot.com

- [React Router Docs](https://reactrouter.com/)

## Development

From your terminal:

```sh
npm run dev
```

This starts your app in development mode, rebuilding assets on file changes.

## Deployment

The site runs as a Node process behind a reverse proxy. See [`deploy/systemd`](./deploy/systemd/README.md) for the unit, deploy script and Caddy vhost.

## Upgrading

Note, when upgrading the React version, make sure to clean up the `/content/build` folder and running `npm run content:watch` again to rebuild the content. This is because the content build process uses the React version to render the MDX files.

```sh
rm -rf content/build
npm run content:watch
```

## License

- **Code** — MIT. See [`LICENSE`](./LICENSE).
- **Brand assets** — the Rowinbot mark, logos, icons, favicons and related artwork in [`brand/`](./brand) (and the branded images they produce under `public/`, e.g. the favicon and Open Graph images) are **creative work, All Rights Reserved**. They are **not** covered by the MIT license — see [`brand/LICENSE`](./brand/LICENSE). They live here only so the official rowinbot.com site can render its own branding.
