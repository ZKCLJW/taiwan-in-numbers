// Taiwan in Numbers - the router and the interactive wiring. Hash routes keep every section
// reachable by a link (and by a screenshot URL): #/ population, #/economy, #/trade, #/society,
// #/regions, #/sources. The economy chart toggle and the regions table (search + sorting) are
// wired after each render, and both genuinely work.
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

function renderRegions() {
  const q = (document.getElementById('region-q').value || '').toLowerCase();
  const rows = regionState.rows.filter((r) => r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q));
  const max = TW.regions[0].pop;
  document.getElementById('region-body').innerHTML = rows.map((r) => {
    const share = (r.pop / TOTAL_POP * 100);
    return `<tr><td><span class="bar" style="width:${Math.max(3, (r.pop / max) * 120)}px"></span>${r.name}</td>` +
      `<td>${r.type}</td><td class="num">${fmtPop(r.pop)}</td><td class="num">${share.toFixed(1)}%</td></tr>`;
  }).join('') || '<tr><td colspan="4">No city or county matches that search.</td></tr>';
  document.getElementById('region-count').textContent = rows.length + ' of ' + TW.regions.length + ' regions';
}

const regionState = { rows: [...TW.regions], key: 'pop', dir: -1 };

function wireRegions() {
  regionState.rows = [...TW.regions].sort((a, b) => b.pop - a.pop);
  regionState.key = 'pop';
  regionState.dir = -1;
  renderRegions();
  document.getElementById('region-q').addEventListener('input', renderRegions);
  document.querySelectorAll('table.regions th').forEach((th) => {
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
  const g = document.getElementById('tg-growth');
  const c = document.getElementById('tg-capita');
  if (!g || !c) return;
  const show = (which) => {
    g.classList.toggle('on', which === 'growth');
    c.classList.toggle('on', which === 'capita');
    document.getElementById('econ-title').textContent = which === 'growth'
      ? 'Real GDP growth, 2016–2024 (%)'
      : 'GDP per capita, 2016–2024 (US$)';
    document.getElementById('econ-body').innerHTML = which === 'growth'
      ? lineChart(TW.growth, { color: '#c2402a', label: 'Real GDP growth percent', fmt: (v) => v.toFixed(1), min: 0, max: 7.5 })
      : lineChart(TW.perCapita, { color: '#24507e', label: 'GDP per capita in US dollars', fmt: (v) => '$' + Math.round(v / 1000) + 'k', min: 20000, max: 36000 });
  };
  g.addEventListener('click', () => show('growth'));
  c.addEventListener('click', () => show('capita'));
}

function render() {
  const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
  const route = routes[path] || routes['/'];
  app.innerHTML = Views[route.view]();
  document.querySelectorAll('.mainnav a').forEach((a) =>
    a.classList.toggle('active', a.dataset.nav === route.nav));
  if (route.view === 'regions') wireRegions();
  if (route.view === 'economy') wireEconomy();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
