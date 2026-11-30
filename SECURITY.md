# Security Policy — UHQ-Addon-Wallet

## Supported versions

Only the **latest release** of UHQ-Addon-Wallet receives security fixes. Please update before reporting.

## Reporting a vulnerability

**Do not open a public issue for security problems.**

- Preferred: [report it privately on GitHub](https://github.com/BloumeSAS/UHQ-Addon-Wallet/security/advisories/new) (Security → Report a vulnerability).
- Or by e-mail: **contact@bloume.fr** (subject `[SECURITY]`)

Please include the affected version, steps to reproduce and the impact. We acknowledge reports within **72 hours** and keep you informed until a fix is released. Reporters are credited in the release notes unless they prefer otherwise.

## Automated checks

- **Dependabot**: weekly dependency and security updates; every update must pass CI (build + Docker image) before merging.
- **CodeQL** code scanning on every push and pull request.
- **Secret scanning** with push protection.
- **Dependency review** on pull requests (blocks known high/critical vulnerabilities).
