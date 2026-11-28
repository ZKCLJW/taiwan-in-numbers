# Taiwan in Numbers — a national statistics atlas

[![Competition](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=national-statistics)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/ZKCLJW/taiwan-in-numbers/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=national-statistics)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/ZKCLJW/taiwan-in-numbers/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=national-statistics)

An entry for the make.fun bounty [Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=national-statistics).

A national statistics site for **Taiwan**, built as a readable atlas rather than a data dump.
Six linked sections, each a click away: an **Overview** with the headline figures and the
population curve since 1960, scrubbed by a year slider; **Population** — births halving in a
generation, the births-versus-deaths crossover computed from the official counts, the age
structure, a thirty-year ageing chart with the demographers' 7% / 14% / 20% threshold lines,
and dependency ratios computed from the age bands; **Economy** — one chart that toggles
between four official series (GDP growth, GDP per capita, CPI inflation and unemployment,
each with its own source stamp), the sector composition of GDP, and a minimum-wage chart
tracing the wage floor's rise every year from 2016 to 2025; **Trade** — exports and imports
with a toggle to the trade surplus (computed live from the same series), what Taiwan sells
(electronic parts are 39% of it) and where it goes; **Society** — health cover over 99%,
literacy, energy, and life expectancy by sex; and **Regions** — all 22 cities and counties
in a table you can search, sort, and compare side by side (tick up to three), headed by an
aggregate panel computed live from the table itself. Every figure is an official statistic and names its publisher
(DGBAS, the Ministry of the Interior, the Ministry of Finance and others), with a Sources &
method page explaining the stamps.

## Layout

- `app/index.html` — the page shell and navigation
- `app/data.js` — every figure, grouped by section, each with its source
- `app/views.js` — the six views and the hand-drawn SVG charts
- `app/main.js` — the hash router, the overview year slider, the economy and trade chart
  toggles, the regions search, sorting and compare tray
- `app/style.css` — the ink-and-paper editorial styling
- `main.ts` — the handover program: copies `app/` and `screenshots/` to the output and writes
  the dossier with the vendored library

## Run it

Requires Node.js 22.18 or later, standard library only:

```
node serve.ts          # serves app/ locally
MAKEFUN_OUTPUT_DIR=out node main.ts   # build the handover output
```

MIT licensed.
