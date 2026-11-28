// Taiwan in Numbers - the router and the interactive wiring. Hash routes keep every section
// reachable by a link (and by a screenshot URL): #/ population, #/economy, #/trade, #/society,
// #/regions, #/sources. Wired after each render, and all genuinely working: the overview year
// slider that scrubs the population curve, the economy and trade chart toggles (the trade
// surplus is computed live from the exports and imports series), and the regions table with
// search, column sorting and a three-region compare tray.
'use strict';

const app = document.getElementById('app');
const TOTAL_POP = TW.regions.reduce((a, r) => a + r.pop, 0);

const routes = {
  '/': { view: 'home', nav: 'home' },
  '/population': { view: 'population', nav: 'population' },
  '/economy': { view: 'economy', nav: 'economy' },
  '/trade': { view: 'trade', nav: 'trade' },
  '/society': { view: 'society', nav: 'society' },
  '/regions': { view: 'regions', nav: 'regions' },
  '/sources': { view: 'sources', nav: 'regions' },
};

function fmtPop(n) {
  return n >= 1000000 ? (n / 1000000).toFixed(2) + ' M' : Math.round(n / 1000) + ' k';
}

function renderCompare() {
  const panel = document.getElementById('compare-panel');
  if (!panel) return;
  const picked = regionState.selected
    .map((name) => TW.regions.find((r) => r.name === name))
    .filter(Boolean);
  if (picked.length === 0) {
    panel.innerHTML = '<h3>Compare regions</h3><p class="note">Tick up to three regions in the ' +
      'table\'s Compare column and they will be set side by side here — handy for seeing how a ' +
      'county stacks up against a big municipality.</p>';
    return;
  }
  const max = Math.max(...picked.map((r) => r.pop));
  const cards = picked.map((r) => {
    const share = (r.pop / TOTAL_POP * 100);
    return `<div class="cmp-card"><div class="cmp-name">${r.name}</div>` +
      `<div class="cmp-pop">${fmtPop(r.pop)}</div>` +
      `<div class="cmp-sub">${r.type}</div>` +
      `<div class="cmp-sub">${share.toFixed(1)}% of Taiwan's people</div>` +
      `<div class="cmp-track"><span style="width:${Math.max(3, (r.pop / max) * 100)}%"></span></div>` +
      `<div class="cmp-sub">${max === r.pop ? 'the largest of this set' : (r.pop / max * 100).toFixed(0) + '% the size of ' + picked.find((p) => p.pop === max).name}</div></div>`;
  }).join('');
  panel.innerHTML = `<div class="cmp-head"><h3>Side by side</h3>` +
    `<button id="cmp-clear" type="button">Clear selection</button></div>` +
    `<div class="cmp-grid">${cards}</div>`;
}

function renderRegions() {
  const q = (document.getElementById('region-q').value || '').toLowerCase();
  const rows = regionState.rows.filter((r) => r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q));
  const max = TW.regions[0].pop;
  document.getElementById('region-body').innerHTML = rows.map((r) => {
    const share = (r.pop / TOTAL_POP * 100);
    const checked = regionState.selected.includes(r.name) ? ' checked' : '';
    return `<tr><td class="cmpcell"><input type="checkbox" class="cmp" data-name="${r.name}"${checked} aria-label="Compare ${r.name}"></td>` +
      `<td><span class="bar" style="width:${Math.max(3, (r.pop / max) * 120)}px"></span>${r.name}</td>` +
      `<td>${r.type}</td><td class="num">${fmtPop(r.pop)}</td><td class="num">${share.toFixed(1)}%</td></tr>`;
  }).join('') || '<tr><td colspan="5">No city or county matches that search.</td></tr>';
  document.getElementById('region-count').textContent = rows.length + ' of ' + TW.regions.length + ' regions';
  renderCompare();
}

const regionState = { rows: [...TW.regions], key: 'pop', dir: -1, selected: [] };

function wireRegions() {
  regionState.rows = [...TW.regions].sort((a, b) => b.pop - a.pop);
  regionState.key = 'pop';
  regionState.dir = -1;
  regionState.selected = [];
  renderRegions();
  document.getElementById('region-q').addEventListener('input', renderRegions);
  document.getElementById('region-body').addEventListener('change', (e) => {
    const box = e.target.closest('input.cmp');
    if (!box) return;
    const name = box.dataset.name;
    if (box.checked) {
      if (regionState.selected.length >= 3) { box.checked = false; return; }
      regionState.selected.push(name);
    } else {
      regionState.selected = regionState.selected.filter((n) => n !== name);
    }
    renderCompare();
  });
  document.getElementById('compare-panel').addEventListener('click', (e) => {
    if (e.target.id !== 'cmp-clear') return;
    regionState.selected = [];
    renderRegions();
  });
  document.querySelectorAll('table.regions th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (regionState.key === key) regionState.dir *= -1;
      else { regionState.key = key; regionState.dir = key === 'pop' || key === 'share' ? -1 : 1; }
      const val = (r) => key === 'share' ? r.pop / TOTAL_POP : key === 'pop' ? r.pop : r[key].toLowerCase();
      regionState.rows.sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * regionState.dir);
      renderRegions();
    });
  });
}

function wireEconomy() {
  const btns = {
    growth: document.getElementById('tg-growth'),
    capita: document.getElementById('tg-capita'),
    cpi: document.getElementById('tg-cpi'),
    unemp: document.getElementById('tg-unemp'),
  };
  if (!btns.growth || !btns.capita || !btns.cpi || !btns.unemp) return;
  // Each series swaps in its own chart AND its own source line, so the stamp under the
  // chart always names the series actually on screen.
  const configs = {
    growth: {
      title: 'Real GDP growth, 2016–2024 (%)',
      html: () => lineChart(TW.growth, { color: '#c2402a', label: 'Real GDP growth percent', fmt: (v) => v.toFixed(1), min: 0, max: 7.5 }) + srcLine(TW.growth.source),
    },
    capita: {
      title: 'GDP per capita, 2016–2024 (US$)',
      html: () => lineChart(TW.perCapita, { color: '#24507e', label: 'GDP per capita in US dollars', fmt: (v) => '$' + Math.round(v / 1000) + 'k', min: 20000, max: 36000 }) + srcLine(TW.perCapita.source),
    },
    cpi: {
      title: 'Inflation — CPI annual change, 2016–2024 (%)',
      html: () => lineChart(TW.cpi, { color: '#b07d2b', label: 'Consumer price inflation percent', fmt: (v) => v.toFixed(2), min: -0.6, max: 3.4 }) + srcLine(TW.cpi.source),
    },
    unemp: {
      title: 'Unemployment rate, 2016–2024 (%, annual average)',
      html: () => lineChart(TW.unemployment, { color: '#6b4a8a', label: 'Unemployment rate percent', fmt: (v) => v.toFixed(2), min: 3.2, max: 4.1 }) + srcLine(TW.unemployment.source),
    },
  };
  const show = (which) => {
    for (const k of Object.keys(btns)) btns[k].classList.toggle('on', k === which);
    document.getElementById('econ-title').textContent = configs[which].title;
    document.getElementById('econ-body').innerHTML = configs[which].html();
  };
  for (const k of Object.keys(btns)) btns[k].addEventListener('click', () => show(k));
}

function wireHome() {
  const slider = document.getElementById('pop-year');
  const readout = document.getElementById('pop-readout');
  const body = document.getElementById('pop-body');
  if (!slider || !readout || !body) return;
  const show = () => {
    const i = Number(slider.value);
    const yr = TW.popTrend.years[i];
    const v = TW.popTrend.values[i];
    let text = `${yr} — ${v.toFixed(2)} million`;
    if (i > 0) {
      const d = v - TW.popTrend.values[i - 1];
      text += d >= 0
        ? `, up ${(d * 1000).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} thousand since ${TW.popTrend.years[i - 1]}`
        : `, down ${Math.abs(d * 1000).toFixed(0)} thousand since ${TW.popTrend.years[i - 1]}`;
    } else {
      text += ', the first year shown';
    }
    readout.textContent = text;
    body.innerHTML = lineChart(TW.popTrend, { color: '#c2402a', label: 'Population trend in millions', fmt: (v2) => v2.toFixed(1), min: 9, max: 25, area: 'rgba(194,64,42,0.10)', highlight: i });
  };
  slider.addEventListener('input', show);
  show();
}

function wireTrade() {
  const b = document.getElementById('tg-bars');
  const s = document.getElementById('tg-surplus');
  if (!b || !s) return;
  const surplus = {
    years: TW.tradeBalance.years,
    values: TW.tradeBalance.exports.map((e, i) => Math.round((e - TW.tradeBalance.imports[i]) * 10) / 10),
    source: TW.tradeBalance.source,
  };
  const show = (which) => {
    b.classList.toggle('on', which === 'bars');
    s.classList.toggle('on', which === 'surplus');
    document.getElementById('trade-title').textContent = which === 'bars'
      ? 'Exports and imports by year (US$ billions)'
      : 'Trade surplus by year (US$ billions, exports minus imports)';
    document.getElementById('trade-body').innerHTML = which === 'bars'
      ? tradeChart(TW.tradeBalance)
      : lineChart(surplus, { color: '#2e7d6b', label: 'Trade surplus in US dollars billions', fmt: (v) => v.toFixed(1), min: 0, max: 95, area: 'rgba(46,125,107,0.12)' });
  };
  b.addEventListener('click', () => show('bars'));
  s.addEventListener('click', () => show('surplus'));
}

function render() {
  const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
  const route = routes[path] || routes['/'];
  app.innerHTML = Views[route.view]();
  document.querySelectorAll('.mainnav a').forEach((a) =>
    a.classList.toggle('active', a.dataset.nav === route.nav));
  if (route.view === 'home') wireHome();
  if (route.view === 'regions') wireRegions();
  if (route.view === 'economy') wireEconomy();
  if (route.view === 'trade') wireTrade();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
