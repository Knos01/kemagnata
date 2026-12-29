# Kemagnata

A private map of the places where I ate, to share with friends who ask "where should I eat in…?".

- **Guests** open a secret link and see only the recommended places, on a world map and in a
  list with search and filters.
- **The owner** logs in to add places, visits, photos and private notes, from a phone or a
  computer. Visit dates and disappointing places are never sent to guests.

The app runs on Cloudflare Workers with D1 and R2. It works locally; it has not been deployed
yet. The [roadmap](docs/roadmap.md) shows what exists and what comes next.

## Try it locally

You need Node.js 22 or newer, and [pnpm](https://pnpm.io). The sample places are invented.

```sh
pnpm install
pnpm secrets:local
pnpm db:migrate:local
pnpm db:seed:local
pnpm dev
```

Open the address that Wrangler prints and log in with `OWNER_PASSPHRASE` from the generated
`.dev.vars` file. "Copia link" gives the guest link.

## Documentation

- [Documentation map](docs/README.md)
- [Product requirements](docs/product/project-specification.md)
- [Architecture](docs/arc42/README.md) and [the decision behind every choice](docs/arc42/decisions/README.md)
- [Development and tests](docs/development.md)
- [First deployment](docs/operations/deploy.md)
- [Contributing](CONTRIBUTING.md) and [agent instructions](AGENTS.md)
- [Method guides](docs/guides/README.md) from the
  [FounDaTionZy](https://github.com/Meguazy/FounDaTionZy) foundation

## License

[MIT](LICENSE). It covers code and documents, not anyone's reviews or photos.
