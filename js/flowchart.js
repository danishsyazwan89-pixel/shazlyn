// Draws a flowchart for a loop from the `chart` part of a program.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function shapeMarkup(kind, cx, cy, w, h) {
  const l = cx - w / 2, r = cx + w / 2, t = cy - h / 2, b = cy + h / 2;
  if (kind === 'terminal') return `<rect class="shape" x="${l}" y="${t}" width="${w}" height="${h}" rx="${h / 2}"/>`;
  if (kind === 'decision') return `<path class="shape" d="M${cx} ${t}L${r} ${cy}L${cx} ${b}L${l} ${cy}Z"/>`;
  if (kind === 'io') return `<path class="shape" d="M${l + 16} ${t}H${r}L${r - 16} ${b}H${l}Z"/>`;
  return `<rect class="shape" x="${l}" y="${t}" width="${w}" height="${h}"/>`;
}

function symbolIcon(kind) {
  return `<svg class="node ${kind} icon" viewBox="0 0 84 48" width="84" height="48" aria-hidden="true">${shapeMarkup(kind, 42, 24, kind === 'decision' ? 76 : 78, kind === 'decision' ? 44 : 34)}</svg>`;
}

function drawFlowchart(chart, value, title) {
  const CX = 180, LEFT = 22, RIGHT = 338, GAP = 30;
  const fill = (s) => s.replace('{n}', value);
  const nodes = [], edges = [];
  let y = 8;

  const place = (id, kind, text) => {
    const lines = fill(text).split('|');
    const size = { terminal: [104, 38], decision: [212, 92], io: [196, lines.length > 1 ? 54 : 42], process: [180, lines.length > 1 ? 54 : 42] }[kind];
    const n = { id, kind, lines, w: size[0], h: size[1], cy: y + size[1] / 2 };
    n.top = y; n.bottom = y + size[1];
    y = n.bottom + GAP;
    nodes.push(n);
    return n;
  };
  const link = (from, to, d, label) => edges.push({ from: from.id, to: to.id, d, label });
  const down = (a, b, label) => link(a, b, `M${CX} ${a.bottom}V${b.top}`, label && [label, CX + 10, a.bottom + 19, 'start']);

  let prev = place('start', 'terminal', 'START');
  for (const s of chart.before) { const n = place(...s); down(prev, n); prev = n; }

  y += 14; // room for the returning arrow to join
  const loop = [...chart.top.map((s) => place(...s))];
  const check = place(chart.check[0], 'decision', chart.check[1]);
  loop.push(check, ...chart.bottom.map((s) => place(...s)));
  const first = loop[0];
  down(prev, first);
  const exitLabel = chart.again === 'YES' ? 'NO' : 'YES';
  for (let i = 1; i < loop.length; i++) down(loop[i - 1], loop[i], loop[i - 1] === check ? chart.again : null);

  const last = loop[loop.length - 1];
  const joinY = first.top - 20;
  const back = `M${CX - last.w / 2 + (last.kind === 'io' ? 8 : 0)} ${last.cy}H${LEFT}V${joinY}H${CX}`;
  link(last, first, `${back}V${first.top}`, last === check ? [chart.again, CX - check.w / 2 - 6, check.cy - 9, 'end'] : null);

  if (last !== check) y += 6;
  const after = [...chart.after.map((s) => place(...s)), place('end', 'terminal', 'END')];
  if (last === check) down(check, after[0], exitLabel);
  else {
    const a = after[0];
    link(check, a, `M${CX + check.w / 2} ${check.cy}H${RIGHT}V${a.cy}H${CX + a.w / 2 - (a.kind === 'io' ? 8 : 0)}`, [exitLabel, CX + check.w / 2 + 6, check.cy - 9, 'start']);
  }
  for (let i = 1; i < after.length; i++) down(after[i - 1], after[i]);

  const height = y - GAP + 8;
  const mark = `arrow-${Math.random().toString(36).slice(2, 8)}`;
  const edgeSvg = edges.map((e) => `<path class="edge" data-from="${e.from}" data-to="${e.to}" d="${e.d}" marker-end="url(#${mark})"/>` +
    (e.label ? `<text class="edge-label" x="${e.label[1]}" y="${e.label[2]}" text-anchor="${e.label[3]}">${e.label[0]}</text>` : '')).join('');
  const nodeSvg = nodes.map((n) => `<g class="node ${n.kind}" data-node="${n.id}">${shapeMarkup(n.kind, CX, n.cy, n.w, n.h)}` +
    n.lines.map((t, i) => `<text x="${CX}" y="${n.cy + 5 + (i - (n.lines.length - 1) / 2) * 17}" text-anchor="middle">${esc(t)}</text>`).join('') + '</g>').join('');

  return `<svg class="chart" viewBox="0 0 360 ${height}" role="img" aria-label="${esc(title)}">
    <defs><marker id="${mark}" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="10" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#182657"/></marker></defs>
    ${edgeSvg}${nodeSvg}<circle class="token" r="8" cx="${CX}" cy="-20"/></svg>`;
}
