# Repository settings

What is set on GitHub and no file here shows. A change of a setting changes this page in the same week.

**Nothing here may cost money.** A switch that names credits, a licence, a trial or a payment stays off
([standard, 7C.7](https://github.com/Vercroft/engineering-practices/blob/main/STANDARD.md)).

Last compared with GitHub: 2026-12-28. Compare again with each monthly update pull request, and when GitHub announces
a change of prices.

## Free only while GitHub says so

| Feature | Here | Free because | If that changes |
|---|---|---|---|
| Actions on standard runners | On | [The repository is public](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | Stop the scheduled workflows first |
| Pages | On | [The repository is public](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) | Move the gallery to another host |
| Code scanning, secret scanning | On | [The repository is public](https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security) | Switch it off |
| Copilot Autofix | On, by GitHub's default | [It uses no AI credits](https://docs.github.com/en/code-security/concepts/code-scanning/autofix-for-code-scanning) | Switch it off: nothing here needs it |

So the repository stays public.

## Never switch on

| Feature | Why |
|---|---|
| AI Scan, all three switches | [Uses paid credits, in a public repository too](https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security) |
| Agentic autofix | The same |
| Push protection for AI-detected secrets | The same, for every push it scans. The plain push protection is another switch, and is on |
| Automatic Copilot code review, in the ruleset | It needs AI credits |
| Larger runners | [Always billed](https://docs.github.com/en/billing/concepts/product-billing/github-actions) |

## The other settings

| Where in Settings | Set to |
|---|---|
| General, Features | Issues on; Wikis, Projects, Discussions and Sponsorships off |
| General, Social preview | The picture `gallery/public/share.jpg` |
| The About box on the front page | The gallery's address, and topics: what the designs are, and what they can be copied for (`typescript`, `react`, `astro`, `shadcn`, `tailwindcss`) |
| General, Pull requests | Created by collaborators only; merge commits only; head branches are deleted after a merge |
| Rulesets, `main` | A pull request with one approval, and the checks that [CONTRIBUTING.md](../CONTRIBUTING.md) names; no force-push, no deletion |
| Environments, `github-pages` | Only `main` deploys; administrators cannot bypass it |
| Pages | Source: GitHub Actions |
| Advanced Security | Private vulnerability reporting, Dependabot alerts, Dependabot security updates and push protection on |
| Actions, variables | `ALLOWED_COMMIT_IDENTITIES`: who may stand in a commit |
| Issues, labels | `idea`, which the issue form sets |
