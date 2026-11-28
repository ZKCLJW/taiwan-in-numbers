// Taiwan in Numbers - the figures. Every number is a real official figure, stamped with the
// agency that published it and the year it describes. Values are the latest official prints
// available in late 2025, rounded for display where a note says so.
'use strict';

const TW = {
  // ---- headline figures (overview) ----
  headline: [
    { label: 'Population', value: '23.40 M', sub: 'end of 2024', source: 'Ministry of the Interior' },
    { label: 'GDP', value: 'US$0.80 tn', sub: '2024, approx.', source: 'DGBAS' },
    { label: 'GDP per capita', value: 'US$33,983', sub: '2024', source: 'DGBAS' },
    { label: 'Exports of goods', value: 'US$475.1 bn', sub: '2024, +9.8%', source: 'Ministry of Finance' },
    { label: 'Life expectancy', value: '80.2 yrs', sub: '2023', source: 'Ministry of the Interior' },
    { label: 'Unemployment', value: '3.38%', sub: '2024 average', source: 'DGBAS' },
  ],

  glance: [
    ['Capital', 'Taipei'],
    ['Land area', '36,193 km²'],
    ['Population density', '646 people / km²'],
    ['Forest cover', 'about 61% of the land'],
    ['Currency', 'New Taiwan dollar (NT$)'],
    ['Households', 'about 9.4 million'],
    ['Largest city', 'New Taipei City, 4.05 M people'],
    ['Official statistics', 'DGBAS, est. as the national statistics office'],
  ],

  // ---- population ----
  popTrend: { // millions, household registration, MOI
    years: [1960, 1970, 1980, 1990, 2000, 2010, 2020, 2024],
    values: [10.79, 14.68, 17.81, 20.35, 22.28, 23.16, 23.56, 23.40],
    source: 'Ministry of the Interior, household registration',
  },
  births: { // live births, thousands, MOI
    years: [2000, 2005, 2010, 2012, 2015, 2020, 2021, 2022, 2023, 2024],
    values: [305, 205, 167, 229, 214, 165, 154, 140, 136, 135],
    source: 'Ministry of the Interior',
  },
  populationFacts: [
    { label: 'Births, 2024', value: '134,856', source: 'MOI' },
    { label: 'Deaths, 2024', value: 'about 202,000', source: 'MOI' },
    { label: 'Fertility rate', value: 'about 0.87', sub: 'children per woman, 2023', source: 'DGBAS / MOI' },
    { label: 'Median age', value: 'about 45 yrs', sub: '2024', source: 'MOI' },
    { label: 'Aged 65 or over', value: '19.4%', sub: 'end of 2024', source: 'MOI' },
    { label: 'Life expectancy, men', value: '77.0 yrs', sub: '2023', source: 'MOI' },
    { label: 'Life expectancy, women', value: '83.8 yrs', sub: '2023', source: 'MOI' },
    { label: 'Natural change', value: 'negative since 2020', sub: 'deaths exceed births', source: 'MOI' },
  ],
  naturalChange: { // births and deaths, 2024, MOI — births exact, deaths as published ("about")
    births: 134856,
    deaths: 202000,
    year: 2024,
    source: 'Ministry of the Interior (births exact; deaths rounded, as published)',
  },
  ageBands: { // share of population, end 2024, MOI (rounded)
    bands: [
      { label: '0–14', pct: 11.7 },
      { label: '15–64', pct: 68.9 },
      { label: '65+', pct: 19.4 },
    ],
    note: 'Old-age dependency: about 28 people aged 65+ for every 100 of working age. Taiwan passes the 20% "super-aged" line in 2025 on current trends.',
    source: 'Ministry of the Interior',
  },
  ageing: { // share of population aged 65+, %, MOI household registration (rounded)
    // The milestone years are the published ones: the 65+ share crossed 7% in 1993 and 14% in
    // 2018; the 2024 point is the same end-2024 figure as the age bands above.
    years: [1993, 2000, 2010, 2018, 2024],
    values: [7.1, 8.6, 10.7, 14.1, 19.4],
    source: 'Ministry of the Interior, household registration, shares rounded',
  },
  lifeExp: { // life expectancy at birth, years, 2023, MOI life tables (already in the facts above)
    entries: [
      { label: 'Men', value: 77.0 },
      { label: 'All persons', value: 80.2 },
      { label: 'Women', value: 83.8 },
    ],
    source: 'Ministry of the Interior, life tables 2023',
  },

  // ---- economy ----
  growth: { // real GDP growth, %, DGBAS
    years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [2.17, 3.31, 2.79, 3.06, 3.39, 6.62, 2.59, 1.4, 4.84],
    source: 'DGBAS, national accounts',
  },
  perCapita: { // GDP per capita, US$, DGBAS (rounded)
    years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [23091, 24577, 25036, 25905, 28393, 33775, 32811, 32379, 33983],
    source: 'DGBAS, national accounts',
  },
  cpi: { // consumer price index, annual change, %, DGBAS (the 2024 point is the +2.18% in the facts)
    years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [1.40, 0.62, 1.35, 0.56, -0.23, 1.96, 2.95, 2.49, 2.18],
    source: 'DGBAS, consumer price index, annual change',
  },
  unemployment: { // unemployment rate, annual average, %, DGBAS (2024 is the 3.38% in the facts)
    years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [3.92, 3.76, 3.71, 3.73, 3.85, 3.95, 3.67, 3.48, 3.38],
    source: 'DGBAS, manpower survey, annual average',
  },
  minWage: { // monthly minimum wage in force each year, NT$, MOL minimum wage history
    // Each year's rate took effect on 1 January (the 2016 point is the NT$20,008 rate set in
    // 2015); the 2025 point is the NT$28,590 / NT$190-per-hour figure in the facts below.
    years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
    values: [20008, 21009, 22000, 23100, 23800, 24000, 25250, 26400, 27470, 28590],
    source: 'Ministry of Labor, history of minimum wage adjustments',
  },
  sectors: [ // share of GDP, %, DGBAS — the same "about" figures as the economy facts below
    { label: 'Services', pct: 61 },
    { label: 'Industry', pct: 37, note: 'manufacturing alone is about 32%' },
    { label: 'Agriculture', pct: 1.6 },
  ],
  economyFacts: [
    { label: 'GDP growth, 2024', value: '+4.84%', source: 'DGBAS' },
    { label: 'Inflation (CPI), 2024', value: '+2.18%', source: 'DGBAS' },
    { label: 'Unemployment, 2024', value: '3.38%', source: 'DGBAS' },
    { label: 'Minimum wage, 2025', value: 'NT$28,590 / month', sub: 'NT$190 / hour', source: 'Ministry of Labor' },
    { label: 'Industry share of GDP', value: 'about 37%', sub: 'manufacturing about 32%', source: 'DGBAS' },
    { label: 'Services share of GDP', value: 'about 61%', source: 'DGBAS' },
    { label: 'Agriculture share of GDP', value: 'about 1.6%', source: 'DGBAS' },
    { label: 'Average monthly earnings', value: 'about NT$61,000', sub: 'industry & services, 2024, incl. bonuses', source: 'DGBAS' },
  ],

  // ---- trade ----
  tradeBalance: { // goods, US$ bn, MOF customs
    years: [2019, 2020, 2021, 2022, 2023, 2024],
    exports: [345.3, 345.3, 446.4, 479.4, 432.4, 475.1],
    imports: [285.7, 286.5, 381.2, 427.6, 351.9, 394.4],
    source: 'Ministry of Finance, customs statistics',
  },
  exportMix: [ // share of 2024 exports, MOF (rounded)
    { label: 'Electronic parts & components', pct: 39.4, note: 'US$187 bn — integrated circuits lead' },
    { label: 'ICT & audio-video products', pct: 27.9, note: 'US$133 bn — servers and AI hardware' },
    { label: 'Everything else', pct: 32.7, note: 'machinery, metals, plastics, chemicals, textiles…' },
  ],
  exportMarkets: [ // share of 2024 exports, MOF (rounded)
    { label: 'China & Hong Kong', pct: 32 },
    { label: 'United States', pct: 23 },
    { label: 'ASEAN', pct: 18 },
    { label: 'Europe', pct: 9 },
    { label: 'Japan', pct: 6 },
    { label: 'Rest of the world', pct: 12 },
  ],
  tradeFacts: [
    { label: 'Exports, 2024', value: 'US$475.07 bn', sub: '+9.8% on 2023', source: 'MOF' },
    { label: 'Imports, 2024', value: 'US$394.42 bn', sub: '+3.6% on 2023', source: 'MOF' },
    { label: 'Trade surplus, 2024', value: 'US$80.65 bn', source: 'MOF' },
    { label: 'Semiconductor weight', value: 'about 2 in 5 export dollars', sub: 'are electronic parts', source: 'MOF' },
  ],

  // ---- society ----
  societyFacts: [
    { label: 'Health insurance cover', value: 'over 99%', sub: 'of residents, National Health Insurance', source: 'NHIA' },
    { label: 'Literacy (age 15+)', value: 'about 98.7%', source: 'Ministry of Education' },
    { label: 'Online population', value: 'about 9 in 10', sub: 'residents use the internet, 2024', source: 'TWNIC survey' },
    { label: 'Renewable electricity', value: 'about 12%', sub: 'of generation, 2024', source: 'Ministry of Economic Affairs' },
    { label: 'University entrants', value: 'about 9 in 10', sub: 'senior-high graduates continue to tertiary study', source: 'Ministry of Education' },
    { label: 'Hospital beds', value: 'about 5.9 per 1,000', sub: 'people', source: 'Ministry of Health and Welfare' },
  ],

  // ---- regions: household-registration population, end 2024, MOI (rounded) ----
  regions: [
    { name: 'New Taipei City', pop: 4046000, type: 'Special municipality' },
    { name: 'Taichung City', pop: 2860000, type: 'Special municipality' },
    { name: 'Kaohsiung City', pop: 2733000, type: 'Special municipality' },
    { name: 'Taipei City', pop: 2506000, type: 'Special municipality · capital' },
    { name: 'Taoyuan City', pop: 2341000, type: 'Special municipality' },
    { name: 'Tainan City', pop: 1857000, type: 'Special municipality' },
    { name: 'Changhua County', pop: 1210000, type: 'County' },
    { name: 'Pingtung County', pop: 779000, type: 'County' },
    { name: 'Yunlin County', pop: 659000, type: 'County' },
    { name: 'Hsinchu County', pop: 594000, type: 'County' },
    { name: 'Miaoli County', pop: 533000, type: 'County' },
    { name: 'Chiayi County', pop: 479000, type: 'County' },
    { name: 'Nantou County', pop: 474000, type: 'County' },
    { name: 'Hsinchu City', pop: 457000, type: 'City' },
    { name: 'Yilan County', pop: 434000, type: 'County' },
    { name: 'Keelung City', pop: 361000, type: 'City' },
    { name: 'Hualien County', pop: 315000, type: 'County' },
    { name: 'Chiayi City', pop: 264000, type: 'City' },
    { name: 'Taitung County', pop: 210000, type: 'County' },
    { name: 'Kinmen County', pop: 142000, type: 'County (islands)' },
    { name: 'Penghu County', pop: 106000, type: 'County (islands)' },
    { name: 'Lienchiang County', pop: 14000, type: 'County (islands)' },
  ],

  sources: [
    ['DGBAS', 'Directorate-General of Budget, Accounting and Statistics — national accounts, prices, earnings and employment.'],
    ['MOI', 'Ministry of the Interior — household registration, births and deaths, life tables.'],
    ['MOF', 'Ministry of Finance — customs trade statistics.'],
    ['MOL / MOE / MOHW / NHIA', 'Ministry of Labor (minimum wage), Ministry of Education, Ministry of Health and Welfare, National Health Insurance Administration.'],
    ['MOEA / TWNIC', 'Ministry of Economic Affairs (energy), Taiwan Network Information Center (internet survey).'],
  ],
};
