<div align="center">

# 💰 UHQ Wallet Add-on

**A balance for every customer: online top-ups, gift codes and a full transaction history.**

Official free add-on for [UHQ Panel OS](https://github.com/BloumeSAS/UHQ-Panel-OS) — by [Bloume SAS](https://bloume.fr)

[![Release](https://img.shields.io/github/v/release/BloumeSAS/UHQ-Addon-Wallet?color=f97316)](https://github.com/BloumeSAS/UHQ-Addon-Wallet/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-online-0ea5e9)](https://uhq-panel-os-docs.bloume.fr/addons/official/wallet)
[![Video](https://img.shields.io/badge/video-YouTube-red?logo=youtube)](https://youtu.be/TxrwwHY6CKM)

🇬🇧 English · [🇫🇷 Français](README.fr.md)

</div>

---

## Features

- Balance and transaction history per customer
- Online top-ups with offers, min / max amounts and tiered bonuses (paid through Orders gateways)
- Gift codes and top-up bonuses (with the Promo Codes add-on)
- Manual credit / debit by administrators
- Internal API used by Orders, Promo Codes and Referral

▶️ **Video — install, test and tour:** https://youtu.be/TxrwwHY6CKM

## Requirements

- UHQ Panel OS (latest version recommended)
- No other add-on required

## Installation

### Bundled (recommended)

The add-on is already included in the UHQ Panel OS image. In the panel, open **Extensions**, find **Wallet** and click **Enable**. Nothing else to configure: the panel starts it as an internal process and serves it under `/addon-proxy/wallet/`.

### Standalone (Docker)

```bash
docker run -d --name uhq-addon-wallet -p 3101:3101 \
  -e PANEL_URL=https://panel.example.com \
  -e PANEL_API_KEY=your-panel-api-key \
  -v uhq-addon-wallet:/app/data \
  ghcr.io/bloumesas/uhq-addon-wallet:latest
```

Then add its URL in **Extensions → Add an add-on**.

## Configuration

| Variable | Description |
|---|---|
| `PORT` | Listening port (default `3101`) |
| `PANEL_URL` | Panel URL (token verification, panel API) |
| `PANEL_API_KEY` | Panel API key (Settings → API key): backups, e-mails, add-on to add-on calls |
| `DB_PATH` | Data file (JSON) |
| `ORDERS_URL` | Orders add-on URL |
| `PROMO_URL` | Promo Codes add-on URL |
| `NODE_ENV` | `production` or `development` |

## Security

Every request is verified by the panel (`/api/panel/security/me`): roles are never read from the token alone. Add-on to add-on calls and backups require the panel API key (`X-Panel-Key`, constant-time comparison). Report vulnerabilities privately — see the [UHQ Panel OS security policy](https://github.com/BloumeSAS/UHQ-Panel-OS/blob/main/SECURITY.md).

## Development

```bash
npm run install:all
cd api && npm run start:dev   # API :3101
cd web && npm run dev         # Vite dev server
npm run build                 # web + api
```

When bundled in the panel image, the web app is built with `--base="/addon-proxy/wallet/"`.

## Documentation

https://uhq-panel-os-docs.bloume.fr/addons/official/wallet

## 💛 Sponsors

UHQ Panel OS, its add-ons and BloumeID are free and open source. Sponsors fund test servers, hosting and development time.

<p align="center">
<a href="https://github.com/sponsors/BloumeSAS"><img src="https://uhq-panel-os-docs.bloume.fr/sponsors.svg" alt="Sponsors" width="800" /></a>
</p>

<p align="center">

[![Sponsor](https://img.shields.io/badge/Sponsor-BloumeSAS-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/BloumeSAS)

</p>

The list updates automatically from [GitHub Sponsors](https://github.com/sponsors/BloumeSAS) — see [all sponsors and tiers](https://uhq-panel-os-docs.bloume.fr/en/sponsors). Contact: sponsor@bloume.fr

## License

[MIT](LICENSE) © [Bloume SAS](https://bloume.fr)
