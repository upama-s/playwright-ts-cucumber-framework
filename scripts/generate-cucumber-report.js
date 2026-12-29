const fs = require('fs');

const jsonPath = 'reports/cucumber-report.json';
const htmlPath = 'reports/cucumber-evidence.html';

if (!fs.existsSync(jsonPath)) {
  throw new Error(`Missing Cucumber JSON report: ${jsonPath}`);
}

const features = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const scenarios = features.flatMap((feature) =>
  (feature.elements || [])
    .filter((scenario) => scenario.type === 'scenario' || scenario.type === 'scenario_outline')
    .map((scenario, index) => {
      const stepStatuses = scenario.steps
        .map((step) => step.result?.status)
        .filter(Boolean);
      const failed = stepStatuses.some((status) =>
        ['failed', 'undefined', 'pending', 'ambiguous'].includes(status)
      );

      return {
        id: `${scenario.id || scenario.name}-${index}`,
        feature: feature.name || 'Feature',
        name: scenario.name || 'Unnamed scenario',
        line: scenario.line,
        status: failed ? 'failed' : 'passed',
        steps: scenario.steps
          .filter((step) => !step.hidden)
          .map((step) => ({
            keyword: step.keyword || '',
            name: step.name || '',
            status: step.result?.status || 'skipped',
            duration: step.result?.duration || 0,
            error: step.result?.error_message || ''
          })),
        videos: scenario.steps
          .flatMap((step) => step.embeddings || [])
          .filter((embedding) => {
            const type = embedding.media_type || embedding.mime_type || '';
            return embedding.data && type.startsWith('video/');
          })
          .map((embedding) => ({
            type: embedding.media_type || embedding.mime_type || 'video/webm',
            data: embedding.data
          }))
      };
    })
);

const reportData = JSON.stringify(scenarios).replace(/</g, '\\u003c');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cucumber Test Evidence</title>
  <style>
    :root { color-scheme: light; --ink:#192522; --muted:#64716c; --line:#dce4df; --paper:#f4f7f3; --white:#fff; --green:#137547; --green-soft:#e0f2e8; --red:#b42331; --red-soft:#fde8e8; --amber:#8b5a12; }
    * { box-sizing:border-box; }
    body { margin:0; color:var(--ink); background:var(--paper); font:14px/1.5 "Segoe UI",sans-serif; }
    button,input { font:inherit; }
    .topbar { display:flex; justify-content:space-between; align-items:center; gap:18px; padding:17px 24px; background:#173d35; color:white; }
    .brand { margin:0; font-size:19px; font-weight:650; }
    .run-summary { display:flex; gap:18px; color:#e4eee8; }
    .run-summary strong { color:white; margin-right:4px; }
    .workspace { display:grid; grid-template-columns:minmax(275px, 350px) minmax(0,1fr); min-height:calc(100vh - 60px); }
    .scenario-nav { border-right:1px solid var(--line); background:#edf2ed; padding:18px 14px; }
    .nav-heading { display:flex; justify-content:space-between; align-items:baseline; margin:0 4px 12px; }
    .nav-heading h2 { margin:0; font-size:16px; }
    .count { color:var(--muted); font-size:12px; }
    .search { width:100%; padding:9px 10px; border:1px solid #c8d3cd; border-radius:5px; background:white; color:var(--ink); }
    .filters { display:flex; gap:5px; margin:10px 0 14px; }
    .filter { border:1px solid #c8d3cd; border-radius:4px; padding:5px 9px; color:#394740; background:transparent; cursor:pointer; }
    .filter[aria-pressed="true"] { background:#173d35; border-color:#173d35; color:white; }
    .scenario-list { display:grid; gap:5px; }
    .scenario-choice { display:grid; grid-template-columns:9px minmax(0,1fr) auto; gap:9px; align-items:start; width:100%; border:1px solid transparent; border-radius:5px; padding:10px 8px; text-align:left; color:var(--ink); background:transparent; cursor:pointer; }
    .scenario-choice:hover { background:#e4ebe5; }
    .scenario-choice[aria-current="true"] { border-color:#b8c8bd; background:white; }
    .choice-dot { width:8px; height:8px; margin-top:6px; border-radius:50%; background:var(--green); }
    .scenario-choice.failed .choice-dot { background:var(--red); }
    .choice-title { display:block; font-weight:600; overflow-wrap:anywhere; }
    .choice-feature { display:block; margin-top:2px; color:var(--muted); font-size:12px; }
    .choice-status { font-size:11px; font-weight:700; color:var(--green); }
    .scenario-choice.failed .choice-status { color:var(--red); }
    .no-results { color:var(--muted); padding:8px; }
    .detail { min-width:0; padding:26px clamp(16px,4vw,48px); }
    .detail-heading { display:flex; justify-content:space-between; gap:20px; align-items:flex-start; padding-bottom:18px; border-bottom:1px solid var(--line); }
    .eyebrow { color:var(--muted); font-size:12px; text-transform:uppercase; }
    .detail-heading h1 { margin:4px 0; font-size:25px; line-height:1.25; overflow-wrap:anywhere; }
    .scenario-status { flex:none; border-radius:4px; padding:4px 9px; background:var(--green-soft); color:var(--green); font-size:12px; font-weight:750; }
    .scenario-status.failed { background:var(--red-soft); color:var(--red); }
    .steps-title { margin:20px 0 8px; font-size:15px; }
    .step-list { display:grid; gap:6px; }
    .step-row { display:grid; grid-template-columns:94px minmax(0,1fr) 68px; gap:12px; align-items:center; width:100%; padding:11px 12px; border:1px solid var(--line); border-radius:5px; text-align:left; color:var(--ink); background:var(--white); }
    button.step-row { cursor:pointer; }
    button.step-row:hover { border-color:#8ea89a; }
    .step-row.failed { border-left:4px solid var(--red); }
    .step-row.passed { border-left:4px solid var(--green); }
    .step-state { color:var(--green); font-size:12px; font-weight:700; text-transform:uppercase; }
    .step-row.failed .step-state { color:var(--red); }
    .step-label { min-width:0; overflow-wrap:anywhere; }
    .step-time { color:var(--muted); text-align:right; font-size:12px; }
    .failure-detail { grid-column:1 / -1; white-space:pre-wrap; overflow-wrap:anywhere; padding:10px; border-radius:4px; background:var(--red-soft); color:#711c25; font:12px/1.5 Consolas,monospace; }
    .evidence { margin-top:22px; border:1px solid var(--line); border-radius:6px; background:var(--white); }
    .evidence summary { padding:13px 15px; cursor:pointer; font-weight:650; }
    .evidence-body { padding:0 15px 15px; }
    .video-frame { width:100%; max-height:68vh; background:#101414; border-radius:4px; }
    .no-video { margin:0; color:var(--muted); }
    .empty-state { color:var(--muted); padding:36px 10px; }
    @media (max-width:760px) {
      .topbar { align-items:flex-start; flex-direction:column; padding:14px 16px; }
      .run-summary { flex-wrap:wrap; gap:8px 14px; }
      .workspace { grid-template-columns:1fr; }
      .scenario-nav { border-right:0; border-bottom:1px solid var(--line); }
      .scenario-list { grid-template-columns:repeat(auto-fit,minmax(230px,1fr)); }
      .detail { padding:20px 15px; }
      .detail-heading h1 { font-size:21px; }
      .step-row { grid-template-columns:72px minmax(0,1fr); gap:8px; }
      .step-time { grid-column:2; text-align:left; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <p class="brand">Cucumber Test Evidence</p>
    <div class="run-summary" id="summary" aria-label="Run summary"></div>
  </header>
  <div class="workspace">
    <aside class="scenario-nav" aria-label="Scenarios">
      <div class="nav-heading"><h2>Scenarios</h2><span class="count" id="visible-count"></span></div>
      <input class="search" id="search" type="search" placeholder="Filter scenarios" aria-label="Filter scenarios">
      <div class="filters" role="group" aria-label="Filter by status">
        <button class="filter" data-filter="all" aria-pressed="true">All</button>
        <button class="filter" data-filter="passed" aria-pressed="false">Passed</button>
        <button class="filter" data-filter="failed" aria-pressed="false">Failed</button>
      </div>
      <nav class="scenario-list" id="scenario-list"></nav>
    </aside>
    <main class="detail" id="detail" aria-live="polite"></main>
  </div>
  <script>
    const scenarios = ${reportData};
    const list = document.getElementById('scenario-list');
    const detail = document.getElementById('detail');
    const search = document.getElementById('search');
    let activeFilter = 'all';
    let selectedId = scenarios[0]?.id;

    const passedCount = scenarios.filter((scenario) => scenario.status === 'passed').length;
    const failedCount = scenarios.length - passedCount;
    document.getElementById('summary').innerHTML =
      '<span><strong>' + scenarios.length + '</strong> total</span>' +
      '<span><strong>' + passedCount + '</strong> passed</span>' +
      '<span><strong>' + failedCount + '</strong> failed</span>';

    function make(tag, className, text) {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    }

    function formatDuration(nanoseconds) {
      return nanoseconds ? Math.round(nanoseconds / 1_000_000) + ' ms' : '0 ms';
    }

    function renderList() {
      const query = search.value.trim().toLowerCase();
      const visible = scenarios.filter((scenario) => {
        const matchesFilter = activeFilter === 'all' || scenario.status === activeFilter;
        const matchesQuery = (scenario.name + ' ' + scenario.feature).toLowerCase().includes(query);
        return matchesFilter && matchesQuery;
      });
      document.getElementById('visible-count').textContent = visible.length + ' shown';
      list.replaceChildren();

      if (!visible.length) {
        list.append(make('p', 'no-results', 'No scenarios match this filter.'));
        return;
      }

      visible.forEach((scenario) => {
        const button = make('button', 'scenario-choice ' + scenario.status);
        button.type = 'button';
        button.setAttribute('aria-current', String(scenario.id === selectedId));
        button.append(make('span', 'choice-dot'));
        const label = make('span');
        label.append(make('span', 'choice-title', scenario.name));
        label.append(make('span', 'choice-feature', scenario.feature));
        button.append(label);
        button.append(make('span', 'choice-status', scenario.status === 'passed' ? 'PASS' : 'FAIL'));
        button.addEventListener('click', () => {
          selectedId = scenario.id;
          renderList();
          renderDetail(scenario);
        });
        list.append(button);
      });
    }

    function renderDetail(scenario) {
      if (!scenario) {
        detail.replaceChildren(make('p', 'empty-state', 'No scenarios are available in this report.'));
        return;
      }

      detail.replaceChildren();
      const heading = make('header', 'detail-heading');
      const titleBlock = make('div');
      titleBlock.append(make('div', 'eyebrow', scenario.feature + (scenario.line ? ' · line ' + scenario.line : '')));
      titleBlock.append(make('h1', '', scenario.name));
      heading.append(titleBlock);
      heading.append(make('span', 'scenario-status ' + scenario.status, scenario.status === 'passed' ? 'PASS' : 'FAIL'));
      detail.append(heading);
      detail.append(make('h2', 'steps-title', 'Step results'));

      const steps = make('div', 'step-list');
      scenario.steps.forEach((step) => {
        const row = make(step.error ? 'button' : 'div', 'step-row ' + step.status);
        if (step.error) {
          row.type = 'button';
          row.setAttribute('aria-expanded', 'false');
        }
        row.append(make('span', 'step-state', step.status));
        row.append(make('span', 'step-label', step.keyword + step.name));
        row.append(make('span', 'step-time', formatDuration(step.duration)));

        if (step.error) {
          row.addEventListener('click', () => {
            const existing = row.querySelector('.failure-detail');
            if (existing) {
              existing.remove();
              row.setAttribute('aria-expanded', 'false');
            } else {
              row.append(make('span', 'failure-detail', step.error));
              row.setAttribute('aria-expanded', 'true');
            }
          });
        }
        steps.append(row);
      });
      detail.append(steps);

      const evidence = make('details', 'evidence');
      const summary = make('summary', '', 'Test evidence · ' + scenario.videos.length + ' video' + (scenario.videos.length === 1 ? '' : 's'));
      evidence.append(summary);
      const evidenceBody = make('div', 'evidence-body');
      if (scenario.videos.length) {
        scenario.videos.forEach((video, index) => {
          const player = make('video', 'video-frame');
          player.controls = true;
          player.preload = 'metadata';
          player.setAttribute('aria-label', 'Video evidence ' + (index + 1));
          const source = document.createElement('source');
          source.src = 'data:' + video.type + ';base64,' + video.data;
          source.type = video.type;
          player.append(source);
          evidenceBody.append(player);
        });
      } else {
        evidenceBody.append(make('p', 'no-video', 'No video was attached to this scenario.'));
      }
      evidence.append(evidenceBody);
      detail.append(evidence);
    }

    search.addEventListener('input', renderList);
    document.querySelectorAll('.filter').forEach((button) => {
      button.addEventListener('click', () => {
        activeFilter = button.dataset.filter;
        document.querySelectorAll('.filter').forEach((filterButton) =>
          filterButton.setAttribute('aria-pressed', String(filterButton === button))
        );
        renderList();
      });
    });

    renderList();
    renderDetail(scenarios.find((scenario) => scenario.id === selectedId));
  </script>
</body>
</html>`;

fs.writeFileSync(htmlPath, html);
console.log(`Enhanced Cucumber report generated: ${htmlPath}`);
