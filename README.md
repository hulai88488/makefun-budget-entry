# Nest — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hulai88488/makefun-budget-entry/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hulai88488/makefun-budget-entry/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Nest** is a household budget that runs entirely in the browser — no account, no network, nothing sent anywhere. It follows one two-adult household through November 2026, with real, consistent figures on every page.

## What it does

- **Dashboard** — income, spending and what is left this month; where the money went; the latest transactions; the bills still to come.
- **Budget** — a monthly limit per category, with a bar for each. Change a limit and the bars move at once. Savings is treated as a bill, not a leftover.
- **Transactions** — every dollar out, in order. Add one, filter by category, or delete one, and the dashboard and budget update with it.
- **Goals** — savings goals with progress. Put money toward one, or start a new goal.
- **Calculator** — the 50 / 30 / 20 rule: split any take-home pay into needs, wants and savings, and see how long the household's goals take to fund at its current pace.

Everything is stored on the device only, in local storage, so a change is still there when the household comes back. Press Alt+R to reset the sample month.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Or open `app/index.html` directly in a desktop or phone browser. No build step, no network, no images.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## License

MIT. See [LICENSE](LICENSE).
