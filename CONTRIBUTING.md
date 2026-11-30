# Contributing to UHQ-Addon-Wallet

Thanks for your interest! Bug reports, ideas, documentation fixes, translations and code are all welcome.
This repository is an **official add-on of [UHQ Panel OS](https://github.com/BloumeSAS/UHQ-Panel-OS)** (NestJS API + React page, embedded in the panel).

## Before you start

- Search the [existing issues](https://github.com/BloumeSAS/UHQ-Addon-Wallet/issues) first.
- For a large change, open an issue to discuss it before writing code.
- Add-on system docs: https://uhq-panel-os-docs.bloume.fr/addons/overview — this add-on: https://uhq-panel-os-docs.bloume.fr/addons/official/wallet

## Development setup

Requirements: Node.js 20+ and a running UHQ Panel OS (local or demo) to connect to.

```bash
git clone https://github.com/BloumeSAS/UHQ-Addon-Wallet.git
cd UHQ-Addon-Wallet
npm run install:all
npm run dev:api     # API (NestJS, watch mode)
npm run dev:web     # page (Vite)
```

Copy the environment variables documented in the README (panel URL, API key, data file).

## Guidelines

- **TypeScript**, strict types.
- **Never trust the JWT alone**: every call is verified by the panel (`PanelAuthService`, `/api/panel/security/me`). Inter-add-on calls use `X-Panel-Key` with a constant-time comparison.
- Every API call from the page is prefixed by `import.meta.env.BASE_URL` (the add-on is served under `/addon-proxy/wallet/`).
- Every UI string has a **French and an English** text.
- One topic per pull request.

## Checks before opening a pull request

```bash
npm run build --prefix web
npm run build --prefix api
```

CI runs the same build plus a Docker image build on every pull request.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/): `feat(scope): …`, `fix(scope): …`, `docs: …`, `chore: …`.

## Good first issues

New here? Look for issues labelled
[`good first issue`](https://github.com/search?q=org%3ABloumeSAS+label%3A%22good+first+issue%22+state%3Aopen&type=issues)
or [`help wanted`](https://github.com/search?q=org%3ABloumeSAS+label%3A%22help+wanted%22+state%3Aopen&type=issues)
across all BloumeSAS repositories. Comment on the issue to say you are working on it, and ask questions there.

## Dependencies

- **Dependabot** opens weekly pull requests (minor and patch versions, grouped). They are merged **only when CI is green** — CI is what checks compatibility.
- **Major versions** (NestJS, Vite, React, TypeScript…) are never bumped automatically: a major upgrade is its own pull request, tested by hand.
- Pull requests adding a dependency with a known high / critical vulnerability or a GPL / AGPL license are blocked by the *Dependency review* check.

## Releases

Releases are **automatic**: when code changed since the last version, no pull request is open, no CodeQL alert is open and CI is green, a patch version is published (tag, GitHub release, Docker image). Maintainers can still cut a release by hand.

## Security

Never report a vulnerability in a public issue: see [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
