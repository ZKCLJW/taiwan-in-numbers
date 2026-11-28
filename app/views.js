// Taiwan in Numbers - the views. Each view is a function returning HTML for one hash route.
// Charts are inline SVG built from the series in data.js: no library, no network, and every
// chart carries its source line underneath, the way a real statistics office prints it.
'use strict';

// ---------- small builders ----------
function statCard(s) {
  return `<div class="stat"><div class="v">${s.value}</div><div class="l">${s.label}</div>` +
    (s.sub ? `<div class="s">${s.sub}</div>` : '') +
    `<div class="src">Source: ${s.source}</div></div>`;
}
function factCard(f) {
  return `<div class="fact"><div class="v">${f.value}</div><div class="l">${f.label}</div>` +
    (f.sub ? `<div class="s">${f.sub}</div>` : '') +
    `<div class="src">Source: ${f.source}</div></div>`;
}
function srcLine(text) {
  return `<p class="src" style="margin-top:6px">Source: ${text}</p>`;
}

// Line chart: series {years, values}; options {unit, color, min, max, height, area (fill colour
// under the line), refLines [{v, label}] (dashed thresholds), highlight (index of a ringed point)}
function lineChart(series, opt) {
  const w = 640, h = opt.height || 240, pl = 44, pr = 12, pt = 16, pb = 30;
  const min = opt.min !== undefined ? opt.min : Math.floor(Math.min(...series.values) * 0.92);
  const max = opt.max !== undefined ? opt.max : Math.ceil(Math.max(...series.values) * 1.05);
  const X = (i) => pl + (i / (series.years.length - 1)) * (w - pl - pr);
  const Y = (v) => pt + (1 - (v - min) / (max - min)) * (h - pt - pb);
  let grid = '';
  for (let g = 0; g <= 3; g++) {
    const v = min + (max - min) * g / 3;
    grid += `<line class="grid" x1="${pl}" y1="${Y(v)}" x2="${w - pr}" y2="${Y(v)}"/>` +
      `<text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12">${opt.fmt ? opt.fmt(v) : v}</text>`;
  }
  const refs = (opt.refLines || []).filter((r) => r.v > min && r.v < max).map((r) => {
    const left = r.pos === 'left';
    return `<line class="refline" x1="${pl}" y1="${Y(r.v)}" x2="${w - pr}" y2="${Y(r.v)}"/>` +
      `<text x="${left ? pl + 5 : w - pr - 4}" y="${Y(r.v) - 5}" text-anchor="${left ? 'start' : 'end'}" font-size="11.5" class="reflabel">${r.tag}</text>`;
  }).join('');
  const pts = series.values.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
  const area = opt.area
    ? `<polygon points="${pl},${h - pb} ${pts} ${X(series.values.length - 1)},${h - pb}" fill="${opt.area}" stroke="none"/>`
    : '';
  const dots = series.values.map((v, i) =>
    (opt.highlight === i ? `<circle cx="${X(i)}" cy="${Y(v)}" r="8" fill="none" stroke="${opt.color}" stroke-width="2"/>` : '') +
    `<circle cx="${X(i)}" cy="${Y(v)}" r="3.4" fill="${opt.color}"/>` +
    `<text x="${X(i)}" y="${Y(v) - 9}" text-anchor="middle" font-size="12" font-weight="bold">${opt.fmt ? opt.fmt(v) : v}</text>` +
    `<text x="${X(i)}" y="${h - 8}" text-anchor="middle" font-size="12">${series.years[i]}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${opt.label}">` +
    grid + `<line class="axis" x1="${pl}" y1="${h - pb}" x2="${w - pr}" y2="${h - pb}"/>` +
    area + refs + `<polyline points="${pts}" fill="none" stroke="${opt.color}" stroke-width="2.6"/>${dots}</svg>`;
}

// Vertical bars: series {years, values}; options {color, fmt}
function barChart(series, opt) {
  const w = 640, h = opt.height || 240, pl = 44, pr = 12, pt = 20, pb = 30;
  const max = Math.ceil(Math.max(...series.values) * 1.12);
  const bw = (w - pl - pr) / series.years.length;
  let grid = '';
  for (let g = 0; g <= 3; g++) {
    const v = max * g / 3;
    const y = pt + (1 - v / max) * (h - pt - pb);
    grid += `<line class="grid" x1="${pl}" y1="${y}" x2="${w - pr}" y2="${y}"/>` +
      `<text x="${pl - 6}" y="${y + 4}" text-anchor="end" font-size="12">${opt.fmt ? opt.fmt(v) : Math.round(v)}</text>`;
  }
  const bars = series.values.map((v, i) => {
    const bh = (v / max) * (h - pt - pb);
    const x = pl + i * bw + bw * 0.18, y = h - pb - bh;
    return `<rect x="${x}" y="${y}" width="${bw * 0.64}" height="${bh}" fill="${opt.color}" rx="2"/>` +
      `<text x="${x + bw * 0.32}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="bold">${opt.fmt ? opt.fmt(v) : v}</text>` +
      `<text x="${x + bw * 0.32}" y="${h - 8}" text-anchor="middle" font-size="12">${series.years[i]}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${opt.label}">` +
    grid + `<line class="axis" x1="${pl}" y1="${h - pb}" x2="${w - pr}" y2="${h - pb}"/>${bars}</svg>`;
}

// Grouped bars for exports vs imports.
function tradeChart(t) {
  const s = { years: t.years, values: t.exports };
  const w = 640, h = 250, pl = 44, pr = 12, pt = 20, pb = 30;
  const max = 520;
  const bw = (w - pl - pr) / t.years.length;
  let grid = '';
  for (let g = 0; g <= 4; g++) {
    const v = max * g / 4;
    const y = pt + (1 - v / max) * (h - pt - pb);
    grid += `<line class="grid" x1="${pl}" y1="${y}" x2="${w - pr}" y2="${y}"/>` +
      `<text x="${pl - 6}" y="${y + 4}" text-anchor="end" font-size="12">${Math.round(v)}</text>`;
  }
  const bars = t.years.map((yr, i) => {
    const gx = pl + i * bw;
    const eh = (t.exports[i] / max) * (h - pt - pb);
    const ih = (t.imports[i] / max) * (h - pt - pb);
    return `<rect x="${gx + bw * 0.14}" y="${h - pb - eh}" width="${bw * 0.32}" height="${eh}" fill="#c2402a" rx="2"/>` +
      `<rect x="${gx + bw * 0.52}" y="${h - pb - ih}" width="${bw * 0.32}" height="${ih}" fill="#24507e" rx="2"/>` +
      `<text x="${gx + bw * 0.5}" y="${h - 8}" text-anchor="middle" font-size="12">${yr}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Exports and imports by year, US dollars">` +
    grid + `<line class="axis" x1="${pl}" y1="${h - pb}" x2="${w - pr}" y2="${h - pb}"/>${bars}</svg>` +
    `<div class="legend"><span><span class="sw" style="background:#c2402a"></span>Exports</span>` +
    `<span><span class="sw" style="background:#24507e"></span>Imports</span><span>US$ billions</span></div>`;
}

// Dependency ratios, computed from the MOI age bands in data.js: dependants per 100 people of
// working age (15–64). Nothing is typed in by hand, so the bars can never drift from the bands.
function dependencyBars() {
  const band = (label) => TW.ageBands.bands.find((b) => b.label === label).pct;
  const work = band('15–64');
  const rows = [
    { label: 'Children 0–14', v: band('0–14') / work * 100, color: '#24507e' },
    { label: 'Older people 65+', v: band('65+') / work * 100, color: '#c2402a' },
    { label: 'All dependants', v: (band('0–14') + band('65+')) / work * 100, color: '#2e7d6b' },
  ];
  return rows.map((r) =>
    `<div class="hbar"><span>${r.label}</span><span class="track"><span class="fill" style="display:block;width:${(r.v / 50) * 100}%;background:${r.color}"></span></span><span class="pct">${r.v.toFixed(1)}</span></div>`).join('');
}

// ---------- views ----------
const Views = {
  home() {
    const glanceRows = TW.glance.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
    return `
    <div class="hero">
      <h1>A whole country, <span class="accent">counted properly.</span></h1>
      <p class="lede">Taiwan in Numbers is a statistics atlas for one of the world's most
      consequential islands: 23.4 million people, the chips in most of the planet's pockets, and a
      demographic curve bending faster than almost anywhere else. Every figure below is an official
      one, and every figure names who published it.</p>
    </div>
    <div class="headline-grid">${TW.headline.map(statCard).join('')}</div>
    <section class="block">
      <h2>The shape of the country</h2>
      <p class="intro">Population rose for six decades, peaked in 2020 at 23.56 million, and has
      eased since — births fell below deaths in 2020 and have stayed there.</p>
      <div class="panel">
        <h3>Population, 1960–2024 (millions)</h3>
        <div id="pop-body">${lineChart(TW.popTrend, { color: '#c2402a', label: 'Population trend in millions', fmt: (v) => v.toFixed(1), min: 9, max: 25, area: 'rgba(194,64,42,0.10)', highlight: TW.popTrend.years.length - 1 })}</div>
        <div class="slider-row">
          <label for="pop-year">Year</label>
          <input type="range" id="pop-year" min="0" max="${TW.popTrend.years.length - 1}" step="1" value="${TW.popTrend.years.length - 1}" aria-label="Scrub the population chart by year">
          <span class="readout" id="pop-readout"></span>
        </div>
        ${srcLine(TW.popTrend.source)}
      </div>
    </section>
    <section class="block">
      <h2>At a glance</h2>
      <div class="two">
        <div class="panel"><table class="glance">${glanceRows}</table></div>
        <div class="panel">
          <h3>Three numbers that explain Taiwan</h3>
          <p class="bigcallout"><b>39%</b> of export dollars are electronic parts — the island's
          factories sit inside most of the world's supply chains.</p>
          <p class="bigcallout" style="margin-top:10px"><b>0.87</b> children per woman — among the
          lowest fertility rates ever recorded in a large society.</p>
          <p class="bigcallout" style="margin-top:10px"><b>80.2 years</b> of life expectancy on
          health insurance that covers over 99% of residents.</p>
          <p class="note">Follow the sections above: Population, Economy, Trade, Society, and all
          22 cities and counties under Regions.</p>
        </div>
      </div>
    </section>`;
  },

  population() {
    const bandMax = 100;
    const bands = TW.ageBands.bands.map((b) =>
      `<div class="hbar"><span>${b.label}</span><span class="track"><span class="fill" style="display:block;width:${(b.pct / bandMax) * 100}%;background:#2e7d6b"></span></span><span class="pct">${b.pct}%</span></div>`).join('');
    return `
    <div class="hero"><h1>Population: <span class="accent">the bend in the curve</span></h1>
    <p class="lede">Taiwan's population story flipped in a single generation: from 305,000 babies in
    2000 to 135,000 in 2024, and a median age near 45. The island is not shrinking fast — but it is
    ageing fast.</p></div>
    <section class="block">
      <h2>Births, 2000–2024 (thousands)</h2>
      <div class="panel">
        ${barChart(TW.births, { color: '#24507e', label: 'Live births per year in thousands', fmt: (v) => Math.round(v) })}
        ${srcLine(TW.births.source + '. The 2012 bump is the dragon year, long believed lucky for children.')}
      </div>
    </section>
    <section class="block">
      <h2>Natural change: the crossover</h2>
      <p class="intro">Since 2020 the island has recorded more deaths than births every year —
      the “natural decrease” behind the population peak. Here is the 2024 arithmetic, from the
      same Ministry of the Interior counts used across this page.</p>
      <div class="panel" id="natural-change">
        <h3>Births and deaths, 2024</h3>
        <div class="hbar"><span>Births</span><span class="track"><span class="fill" style="display:block;width:${(TW.naturalChange.births / TW.naturalChange.deaths * 100).toFixed(1)}%;background:#24507e"></span></span><span class="pct">${TW.naturalChange.births.toLocaleString('en-US')}</span></div>
        <div class="hbar"><span>Deaths</span><span class="track"><span class="fill" style="display:block;width:100%;background:#c2402a"></span></span><span class="pct">about ${TW.naturalChange.deaths.toLocaleString('en-US')}</span></div>
        <p class="note">Deaths exceeded births by about ${Math.round((TW.naturalChange.deaths - TW.naturalChange.births) / 1000)},000 people in 2024
        (computed from the two bars) — before migration, that gap alone is roughly the population
        of a small county, every year.</p>
        ${srcLine(TW.naturalChange.source)}
      </div>
    </section>
    <section class="block">
      <h2>Who the 23.4 million are</h2>
      <div class="factgrid">${TW.populationFacts.map(factCard).join('')}</div>
      <div class="panel">
        <h3>Age structure, end of 2024</h3>
        ${bands}
        <p class="note">${TW.ageBands.note}</p>
        ${srcLine(TW.ageBands.source)}
      </div>
    </section>
    <section class="block" id="ageing">
      <h2>Thirty years of ageing</h2>
      <p class="intro">The share of residents aged 65 and over has nearly tripled in three
      decades. Demographers grade societies by this share: 7% is an “ageing society”, 14% an
      “aged society”, 20% a “super-aged society” — the dashed lines on the chart.</p>
      <div class="panel">
        <h3>Residents aged 65 and over, 1993–2024 (% of population)</h3>
        ${lineChart(TW.ageing, { color: '#2e7d6b', label: 'Share of population aged 65 and over, percent', fmt: (v) => v.toFixed(1), min: 0, max: 22, area: 'rgba(46,125,107,0.12)', refLines: [{ v: 20, tag: '20% · super-aged', pos: 'left' }, { v: 14, tag: '14% · aged, crossed 2018', pos: 'right' }, { v: 7, tag: '7% · ageing, crossed 1993', pos: 'right' }] })}
        ${srcLine(TW.ageing.source)}
      </div>
      <div class="panel">
        <h3>Who supports whom — dependants per 100 people of working age (15–64)</h3>
        ${dependencyBars()}
        <p class="note">Computed from the end-2024 age bands above: for every 100 working-age
        residents there are about 45 dependants, and nearly two-thirds of them are older people
        rather than children — the arithmetic behind the pension and care debates.</p>
        ${srcLine('Computed from Ministry of the Interior age bands, end of 2024')}
      </div>
    </section>`;
  },

  economy() {
    return `
    <div class="hero"><h1>Economy: <span class="accent">small island, heavyweight output</span></h1>
    <p class="lede">A top-25 world economy on 36,000 km². Growth stumbled in 2023 with the global
    electronics cycle, then snapped back in 2024 on AI hardware demand.</p></div>
    <section class="block">
      <h2>Growth, income, prices and jobs</h2>
      <div class="toggle" role="group" aria-label="Choose the series">
        <button id="tg-growth" class="on" type="button">GDP growth %</button>
        <button id="tg-capita" type="button">GDP per capita US$</button>
        <button id="tg-cpi" type="button">Inflation (CPI) %</button>
        <button id="tg-unemp" type="button">Unemployment %</button>
      </div>
      <div class="panel" id="econ-chart">
        <h3 id="econ-title">Real GDP growth, 2016–2024 (%)</h3>
        <div id="econ-body">${lineChart(TW.growth, { color: '#c2402a', label: 'Real GDP growth percent', fmt: (v) => v.toFixed(1), min: 0, max: 7.5 })}${srcLine(TW.growth.source)}</div>
      </div>
    </section>
    <section class="block">
      <h2>The wage floor</h2>
      <div class="panel">
        <h3>Monthly minimum wage, 2016–2025 (NT$)</h3>
        ${barChart(TW.minWage, { color: '#2e7d6b', label: 'Monthly minimum wage in NT dollars', fmt: (v) => Math.round(v).toLocaleString('en-US') })}
        <p class="note">Raised every single year since 2016 — up ${((TW.minWage.values[TW.minWage.values.length - 1] / TW.minWage.values[0] - 1) * 100).toFixed(1)}% across the
        decade shown (computed from the bars), one of the steadiest policy lines in the whole
        atlas. The hourly rate moved with it, reaching NT$190 in 2025.</p>
        ${srcLine(TW.minWage.source)}
      </div>
    </section>
    <section class="block">
      <h2>What the economy is made of</h2>
      <div class="panel">
        <h3>Shares of GDP, 2024 (approximate)</h3>
        <div class="mixbar">${TW.sectors.map((s, i) => `<div style="width:${s.pct}%;background:${['#24507e', '#c2402a', '#b9ac8e'][i]}" title="${s.label}"></div>`).join('')}</div>
        <ul class="mixlist">${TW.sectors.map((s, i) => `<li><span class="sw" style="display:inline-block;width:12px;height:12px;border-radius:2px;background:${['#24507e', '#c2402a', '#b9ac8e'][i]};margin-right:6px"></span><strong>${s.label} — about ${s.pct}%</strong>${s.note ? ` · ${s.note}` : ''}</li>`).join('')}</ul>
        <p class="note">Industry's share — over a third of GDP, in an economy this rich — is the
        unusual part: most advanced economies de-industrialised long ago. Shares are rounded and
        do not sum to exactly 100.</p>
        ${srcLine('DGBAS, national accounts, 2024, shares rounded')}
      </div>
    </section>
    <section class="block">
      <h2>The economy in facts</h2>
      <div class="factgrid">${TW.economyFacts.map(factCard).join('')}</div>
    </section>`;
  },

  trade() {
    const colors = ['#c2402a', '#24507e', '#b9ac8e'];
    const mix = TW.exportMix.map((m, i) =>
      `<div style="width:${m.pct}%;background:${colors[i]}" title="${m.label}"></div>`).join('');
    const mixList = TW.exportMix.map((m, i) =>
      `<li><span class="sw" style="display:inline-block;width:12px;height:12px;border-radius:2px;background:${colors[i]};margin-right:6px"></span><strong>${m.label} — ${m.pct}%</strong> · ${m.note}</li>`).join('');
    const markets = TW.exportMarkets.map((m) =>
      `<div class="hbar"><span>${m.label}</span><span class="track"><span class="fill" style="display:block;width:${m.pct * 2.6}%"></span></span><span class="pct">${m.pct}%</span></div>`).join('');
    return `
    <div class="hero"><h1>Trade: <span class="accent">the workshop's order book</span></h1>
    <p class="lede">Exports of US$475 billion in 2024 — about US$20,000 for every person on the
    island — and a surplus of US$81 billion. The mix is the story: chips first, everything else
    after.</p></div>
    <section class="block">
      <h2>Exports and imports, 2019–2024</h2>
      <div class="toggle" role="group" aria-label="Choose the trade view">
        <button id="tg-bars" class="on" type="button">Exports &amp; imports</button>
        <button id="tg-surplus" type="button">Trade surplus</button>
      </div>
      <div class="panel">
        <h3 id="trade-title">Exports and imports by year (US$ billions)</h3>
        <div id="trade-body">${tradeChart(TW.tradeBalance)}</div>
        ${srcLine(TW.tradeBalance.source + '; the surplus view is exports minus imports, computed from these figures')}
      </div>
    </section>
    <section class="block">
      <h2>What Taiwan sells</h2>
      <div class="panel">
        <div class="mixbar">${mix}</div>
        <ul class="mixlist">${mixList}</ul>
        ${srcLine('Ministry of Finance, 2024 export values, shares rounded')}
      </div>
      <div class="panel">
        <h3>Where it goes — share of 2024 exports</h3>
        ${markets}
        ${srcLine('Ministry of Finance, shares rounded')}
      </div>
    </section>
    <section class="block">
      <h2>Trade in facts</h2>
      <div class="factgrid">${TW.tradeFacts.map(factCard).join('')}</div>
    </section>`;
  },

  society() {
    return `
    <div class="hero"><h1>Society: <span class="accent">long lives, full classrooms, near-universal cover</span></h1>
    <p class="lede">The social statistics behind the headlines: a single-payer health system that
    covers effectively everyone, near-total literacy, and a power grid in the middle of an energy
    transition.</p></div>
    <section class="block">
      <h2>Society in facts</h2>
      <div class="factgrid">${TW.societyFacts.map(factCard).join('')}</div>
      <div class="panel">
        <h3>Life expectancy at birth, 2023 (years)</h3>
        ${TW.lifeExp.entries.map((e) => `<div class="hbar"><span>${e.label}</span><span class="track"><span class="fill" style="display:block;width:${e.value}%;background:#2e7d6b"></span></span><span class="pct">${e.value.toFixed(1)}</span></div>`).join('')}
        <p class="note">Women outlive men by nearly seven years — a gap in line with other
        long-lived societies, and one reason the older population is mostly female.</p>
        ${srcLine(TW.lifeExp.source)}
      </div>
      <div class="panel">
        <h3>The health bargain</h3>
        <p class="bigcallout">One insurance card, accepted at nearly every clinic and hospital on
        the island, covering <b>over 99% of residents</b> — and life expectancy of <b>80.2
        years</b> to show for it. Administration famously costs about 1–2% of spending.</p>
        <p class="note">National Health Insurance has run since 1995 as a single-payer system.</p>
        ${srcLine('National Health Insurance Administration; Ministry of the Interior life tables, 2023')}
      </div>
    </section>`;
  },

  regions() {
    // Aggregate panel, computed live from the table's own MOI figures — never typed in by
    // hand, so it cannot drift from the rows below.
    const total = TW.regions.reduce((a, r) => a + r.pop, 0);
    const muniPop = TW.regions.filter((r) => r.type.startsWith('Special municipality'))
      .reduce((a, r) => a + r.pop, 0);
    const asc = TW.regions.map((r) => r.pop).sort((a, b) => a - b);
    const median = (asc[asc.length / 2 - 1] + asc[asc.length / 2]) / 2;
    const aggCards = [
      { label: 'Total, all 22 regions', value: (total / 1000000).toFixed(2) + ' M', sub: 'the table below, summed', source: 'Computed from MOI figures below' },
      { label: 'Live in the six special municipalities', value: (muniPop / total * 100).toFixed(1) + '%', sub: 'of all residents', source: 'Computed from MOI figures below' },
      { label: 'Median city or county', value: Math.round(median / 1000) + ' k people', sub: 'half the regions are smaller', source: 'Computed from MOI figures below' },
      { label: 'Largest vs smallest', value: Math.round(TW.regions[0].pop / TW.regions[TW.regions.length - 1].pop) + '×', sub: 'New Taipei City vs Lienchiang County', source: 'Computed from MOI figures below' },
    ].map(factCard).join('');
    return `
    <div class="hero"><h1>Regions: <span class="accent">22 cities and counties</span></h1>
    <p class="lede">Six special municipalities hold roughly seven in ten residents. Search the
    table, click a column heading to sort it — or tick up to three regions in the Compare column
    to set them side by side. The bars scale with New Taipei City, the largest at 4.05 million.</p></div>
    <section class="block">
      <div class="panel" id="regions-agg">
        <h3>The 22 in aggregate — computed from the table</h3>
        <div class="factgrid">${aggCards}</div>
        <p class="note">This panel is arithmetic on the table below, done in your browser:
        add the rows up and this is what falls out.</p>
      </div>
    </section>
    <section class="block">
      <div class="controls">
        <input type="search" id="region-q" placeholder="Search a city or county…" aria-label="Search regions">
        <span class="count" id="region-count"></span>
      </div>
      <div class="panel compare-panel" id="compare-panel"></div>
      <table class="regions">
        <thead><tr>
          <th class="cmphead">Compare</th>
          <th data-sort="name">City / county</th>
          <th data-sort="type">Type</th>
          <th data-sort="pop" class="num">Population</th>
          <th data-sort="share" class="num">Share of Taiwan</th>
        </tr></thead>
        <tbody id="region-body"></tbody>
      </table>
      ${srcLine('Ministry of the Interior, household registration, end of 2024, rounded')}
    </section>`;
  },

  sources() {
    const rows = TW.sources.map(([a, d]) => `<tr><td><strong>${a}</strong></td><td>${d}</td></tr>`).join('');
    return `
    <div class="hero"><h1>Sources <span class="accent">&amp; method</span></h1>
    <p class="lede">Nothing on this site is estimated by its editors. Every figure is an official
    statistic; where a number is rounded or approximate, the card says so.</p></div>
    <section class="block">
      <div class="panel"><table class="glance">${rows}</table>
      <p class="note" style="margin-top:12px">Figures are the latest official prints available in
      late 2025. National accounts and trade values are revised by their agencies from time to
      time; the stamped year is the year the figure describes, not the year it was downloaded.</p>
      </div>
    </section>`;
  },
};
