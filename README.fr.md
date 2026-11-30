[🇬🇧 English](README.md) · 🇫🇷 Français

# 💰 UHQ Wallet Addon

> **Free Addon by [Bloume SAS](https://bloume.fr)**  
> Système de solde par compte proxy pour [UHQ Panel OS](https://github.com/BloumeSAS/UHQ-Panel-OS).

---

## Fonctionnalités

- 💳 **Solde par compte** — chaque compte proxy a son propre portefeuille
- ➕ **Crédit / Débit** — l'admin ajoute ou retire des fonds en un clic
- 📊 **Widget Dashboard** — 3 KPIs en temps réel sur le tableau de bord
- 📋 **Widget SubUsers** — tableau des soldes dans la page sous-utilisateurs
- 🔐 **Authentification JWT** — intégration transparente avec le panel
- 💾 **Backup automatique** — inclus dans les sauvegardes du panel
- 🔄 **Mises à jour détectées** — notification dans le panel à chaque nouvelle version
- 🌍 **i18n** — français et anglais inclus

---

## Prérequis

| Outil | Version minimale |
|---|---|
| Node.js | 20+ |
| UHQ Panel OS | 2.0.0+ |

---

## Installation rapide

```bash
git clone https://github.com/BloumeSAS/UHQ-Addon-Wallet
cd UHQ-Addon-Wallet

# Installer les dépendances
npm run install:all

# Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos valeurs

# Build + démarrage
npm run build
npm start
```

Accès : **http://localhost:3001**

Dans UHQ Panel OS → **Extensions** → entrer `http://localhost:3001`.

---

## Développement

```bash
# Terminal 1 — API NestJS avec hot reload
npm run dev:api     # port 3001

# Terminal 2 — Frontend React (Vite)
npm run dev:web     # port 5174, proxy → 3001
```

---

## Docker

### 🚀 CI/CD & Image Docker Publique (GitHub Actions)

Ce dépôt est configuré pour générer automatiquement une image Docker publique via GitHub Actions et la publier sur **GitHub Packages (GHCR)**.

#### Étapes pour initialiser le dépôt et publier l'image :

1. **Initialiser git et lier votre dépôt GitHub** :
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin https://github.com/BloumeSAS/UHQ-Addon-Wallet.git
   ```

2. **Pousser sur GitHub** pour déclencher le workflow :
   ```bash
   git push -u origin main
   ```

Le workflow défini dans `.github/workflows/publish.yml` va automatiquement builder l'image multi-stage et la publier sur `ghcr.io/bloumesas/uhq-addon-wallet:latest` (ou le nom de votre propre organisation/utilisateur).

*Note : Si votre dépôt GitHub est privé et que vous souhaitez rendre l'image publique, rendez-vous dans les paramètres de votre profil GitHub → **Packages**, sélectionnez le package `uhq-addon-wallet` et changez sa visibilité en **Public** dans les réglages de connexion.*

### 💻 Utilisation Locale

Pour lancer l'addon localement avec Docker Compose (qui va compiler l'image à partir du Dockerfile local) :

```bash
docker compose up -d --build
```

### ☁️ Déploiement Coolify

1. Créez un nouveau service **Docker Compose** dans Coolify.
2. Collez le contenu de `docker-compose.coolify.yml`.
3. Configurez les variables d'environnement dans Coolify :

| Variable | Description |
|---|---|
| `PANEL_URL` | URL du panel (`https://panel.domaine.com`) |
| `PANEL_API_KEY` | Clé API du panel (Paramètres → Clé API) |
| `DOMAIN` | Domaine de l'addon (`wallet.domaine.com`) |

4. Configurez le volume persistant : `wallet_data` → `/app/data`
5. Déployez, puis connectez l'addon dans le panel principal : `https://wallet.domaine.com`

---

## 🏷️ Gestion des Versions

L'addon contient plusieurs fichiers déclarant sa version (`package.json`, `api/package.json`, `web/package.json` et `uhq-manifest.json`).
Pour incrémenter automatiquement la version dans tous ces fichiers en une seule commande et créer le tag Git :

```bash
# Incrémenter la version (ex: v1.0.0 -> v1.0.1)
npm version patch

# Ou pour une version mineure (ex: v1.0.0 -> v1.1.0)
npm version minor

# Envoyer le code et le nouveau tag de version sur GitHub
git push origin main --tags
```

Le push du tag va automatiquement déclencher le workflow GitHub Actions pour compiler et tagger l'image Docker avec la version correspondante (ex: `1.0.1` en plus de `latest`).

---

## Variables d'environnement

| Variable | Défaut | Description |
|---|---|---|
| `PORT` | `3001` | Port d'écoute |
| `PANEL_URL` | `http://localhost:8000` | URL du panel |
| `DB_PATH` | `./wallet-data.json` | Fichier de données |
| `PANEL_API_KEY` | *(vide)* | Clé API pour le backup |
| `NODE_ENV` | `development` | Environnement |

---

## Backup

Les données (wallets + transactions) sont **automatiquement incluses** dans chaque backup UHQ Panel OS. Aucune configuration supplémentaire requise sauf définir `PANEL_API_KEY`.

---

## Structure

```
wallet/
├── api/              NestJS — port 3001
│   └── src/
│       ├── wallet/   Logique + store JSON
│       ├── backup/   Endpoints export/import
│       └── manifest/ Sert uhq-manifest.json
├── web/              React + Vite
│   └── src/
│       ├── pages/    MyBalance · AdminBalances
│       └── widgets/  DashboardWidget
├── uhq-manifest.json
├── Dockerfile
├── docker-compose.yml
└── docker-compose.coolify.yml
```

---

## Sécurité (v1.3.0)

- **Jetons vérifiés par le panel.** Chaque appel est authentifié via `/api/panel/security/me` (signature et expiration contrôlées par le panel) ; un jeton falsifié (`{"role":"ADMIN"}` non signé) est refusé. Avant la 1.3.0, le contenu du jeton était simplement décodé : n'importe qui pouvait se faire passer pour un administrateur et créditer un wallet. **Mettez à jour.**
- Jeton lu **uniquement dans l'en-tête `Authorization`** (jamais en query string), aucun CORS, en-têtes `nosniff` / `no-store`.
- Endpoints internes (`/api/wallet/internal/*`) et sauvegarde : clé `X-Panel-Key` **obligatoire** (refusé si `PANEL_API_KEY` n'est pas configurée), comparaison à temps constant.
- Crédit/débit admin : le compte doit exister dans le panel, montant non nul à 2 décimales maximum, solde jamais négatif.
- Fichier de données illisible : conservé sous `*.corrupt-<date>` (jamais écrasé par un fichier vide).

## Nouveautés v1.3.0 (interface)

- **Page client** : solde en grand, cumuls crédité/dépensé, courbe d'évolution interactive (7 j / 30 j / 90 j / tout), historique filtrable (entrées/sorties), recherche, pagination, origine de chaque opération (administrateur, achat boutique, remboursement), solde après opération, export CSV, états vides explicatifs.
- **Page admin** : indicateurs (total, comptes approvisionnés, solde moyen, comptes à zéro), classement, recherche + filtre + tri + pagination, **fenêtre de crédit/débit** (montants rapides, motifs, aperçu du nouveau solde), historique par compte (filtres, suppression, export), export CSV des comptes.
- Widget Dashboard : un utilisateur simple y voit son propre solde.

## 💛 Sponsors

UHQ Panel OS, ses extensions et BloumeID sont gratuits et open source. Les sponsors financent les serveurs de test, l'hébergement et le temps de développement.

<p align="center">
<a href="https://github.com/sponsors/BloumeSAS"><img src="https://uhq-panel-os-docs.bloume.fr/sponsors.svg" alt="Sponsors" width="800" /></a>
</p>

<p align="center">

[![Sponsor](https://img.shields.io/badge/Sponsor-BloumeSAS-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/BloumeSAS)

</p>

La liste se met à jour automatiquement depuis [GitHub Sponsors](https://github.com/sponsors/BloumeSAS) — voir [tous les sponsors et paliers](https://uhq-panel-os-docs.bloume.fr/sponsors). Contact : sponsor@bloume.fr

## Licence

MIT — © 2026 [Bloume SAS](https://bloume.fr)

---

<div align="center">
  <b>Free Addon by <a href="https://bloume.fr">Bloume SAS</a></b><br>
  <sub>Made for UHQ Panel OS · Open Source · MIT License</sub>
</div>
