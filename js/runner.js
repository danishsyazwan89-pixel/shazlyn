// Runs a program step by step, moving a marker round its flowchart.
function traceProgram(program, value) {
  const steps = [{ node: 'start', vars: {}, note: 'Press Next step to begin.', out: [], rounds: 0 }];
  let out = [], rounds = 0, stuck = false;
  const again = program.chart.again;
  program.run(value, {
    step(node, vars, note, shown) {
      if (shown !== undefined) out = [...out, shown];
      steps.push({ node, vars: { ...vars }, note, out, rounds });
    },
    check(vars, answer, question, reason) {
      // WHILE counts a round when it goes in. REPEAT has already done one when it checks.
      if (again === 'NO' || answer === again) rounds += 1;
      steps.push({ node: program.chart.check[0], vars: { ...vars }, note: question, out, rounds, answer, question, reason });
    },
    stuck(node, note) {
      stuck = true;
      steps.push({ node, vars: { ...steps[steps.length - 1].vars }, note, out, rounds, stuck: true });
    },
  });
  if (!stuck) {
    const times = rounds === 0 ? 'The loop did not run at all.' : `The loop went round ${rounds} ${rounds === 1 ? 'time' : 'times'}.`;
    steps.push({ node: 'end', vars: { ...steps[steps.length - 1].vars }, note: `Finished. ${times}`, out, rounds });
  }
  return steps;
}

function readInput(spec, text) {
  if (spec.type === 'list') {
    const items = text.split(',').map((s) => s.trim()).filter(Boolean);
    if (!items.length) return { error: 'Type at least one password.' };
    if (items.length > 6 || items.some((s) => s.length > 10)) return { error: 'Use up to 6 passwords, with 10 characters or fewer in each.' };
    return { value: items };
  }
  const n = Number(text);
  if (text.trim() === '' || !Number.isInteger(n) || n < spec.min || n > spec.max) return { error: `Type a whole number from ${spec.min} to ${spec.max}.` };
  return { value: n };
}

class Runner {
  // options.simple hides the pseudocode and predictions, for the home page
  constructor(root, program, options = {}) {
    this.root = root;
    this.program = program;
    this.simple = !!options.simple;
    this.onFinish = options.onFinish || (() => {});
    this.timer = null;
    this.frame = null;
    const spec = program.input;
    this.value = readInput(spec, String(spec.value)).value;
    this.build();
  }

  build() {
    const { program: p, simple } = this;
    const spec = p.input;
    this.root.innerHTML = `
      <div class="runner ${simple ? 'simple' : ''}">
        <div class="runner-side">
          <div class="field">
            <label for="in-${p.id}">${esc(spec.label)}</label>
            <input id="in-${p.id}" ${spec.type === 'number' ? `type="number" inputmode="numeric" min="${spec.min}" max="${spec.max}"` : 'type="text" autocomplete="off"'} value="${esc(spec.value)}" aria-describedby="hint-${p.id}">
            <p class="hint" id="hint-${p.id}">${esc(spec.hint)}</p>
          </div>
          <div class="controls">
            ${simple ? '' : '<button class="btn" data-do="next">Next step</button>'}
            <button class="btn ${simple ? '' : 'plain'}" data-do="play">Run it</button>
            ${simple ? '' : '<button class="btn plain" data-do="back">Back</button>'}
            <button class="btn plain" data-do="reset">Start again</button>
          </div>
          <div class="say" aria-live="polite"></div>
          ${simple ? '' : '<ol class="code"></ol>'}
          <div class="state">
            <div><h3>Variables</h3><dl class="vars"></dl></div>
            <div><h3>Output</h3><pre class="out"></pre></div>
          </div>
        </div>
        <div class="runner-chart"></div>
      </div>`;
    this.$ = (s) => this.root.querySelector(s);
    this.$('input').addEventListener('input', () => this.changeInput());
    this.root.querySelectorAll('[data-do]').forEach((b) => b.addEventListener('click', () => this[b.dataset.do]()));
    this.$('.say').addEventListener('click', (e) => {
      const b = e.target.closest('[data-guess]');
      if (b) this.guess(b.dataset.guess);
    });
    this.load();
  }

  load() {
    const label = Array.isArray(this.value) ? '' : String(this.value);
    const p = this.program;
    this.steps = traceProgram(p, this.value);
    this.$('.runner-chart').innerHTML = drawFlowchart(p.chart, label, `Flowchart for ${p.title}`);
    if (!this.simple) {
      this.$('.code').innerHTML = p.lines.map(([id, t]) => `<li data-line="${id || ''}">${esc(t.replace('{n}', label))}</li>`).join('');
    }
    this.reset();
  }

  changeInput() {
    const input = this.$('input');
    const got = readInput(this.program.input, input.value);
    const hint = this.$('.hint');
    hint.textContent = got.error || this.program.input.hint;
    hint.classList.toggle('error', !!got.error);
    input.setAttribute('aria-invalid', String(!!got.error));
    if (got.error) { this.stop(); this.invalid = true; this.show(false); return; }
    this.invalid = false;
    this.value = got.value;
    this.load();
  }

  reset() {
    this.stop();
    this.at = 0;
    this.right = 0;
    this.asked = new Map(); // step number -> was the first guess right?
    this.show(false);
  }

  next() {
    if (this.at < this.steps.length - 1) { this.at += 1; this.show(true); }
  }

  back() {
    this.stop();
    if (this.at > 0) { this.at -= 1; this.show(false); }
  }

  play() {
    if (this.timer) { this.stop(); this.show(false); return; }
    if (this.at >= this.steps.length - 1) this.reset();
    this.timer = setInterval(() => {
      if (!this.root.isConnected) { this.stop(); return; }
      if (this.at >= this.steps.length - 2) this.stop();
      this.next();
    }, this.simple ? 750 : 1000);
    this.next();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }

  guess(answer) {
    const s = this.steps[this.at];
    const ok = answer === s.answer;
    if (!this.asked.has(this.at)) this.asked.set(this.at, ok);
    this.feedback = { ok, text: `${ok ? 'Correct.' : 'Not quite.'} ${s.reason}` };
    this.show(false);
    this.$('[data-do=next]').focus();
  }

  show(move) {
    const s = this.steps[this.at];
    const lastStep = this.at === this.steps.length - 1;
    if (move) this.feedback = null;
    if (this.shownAt !== this.at) this.feedback = null;
    this.shownAt = this.at;

    this.root.querySelectorAll('[data-node]').forEach((n) => n.classList.toggle('on', n.dataset.node === s.node));
    this.root.querySelectorAll('[data-line]').forEach((l) => l.classList.toggle('on', l.dataset.line === s.node));

    const asking = !this.simple && !!s.answer && !this.timer && !this.asked.has(this.at);
    let say;
    if (this.invalid) say = '<p>Fix the value above to run the algorithm.</p>';
    else if (asking) say = `<p>${esc(s.question)}</p><div class="controls"><button class="btn small" data-guess="YES">YES</button><button class="btn small" data-guess="NO">NO</button></div>`;
    else if (this.feedback) say = `<p class="${this.feedback.ok ? 'good' : 'bad'}">${esc(this.feedback.text)}</p>`;
    else if (s.answer) say = `<p>${esc(s.reason)}</p>`;
    else say = `<p>${esc(this.simple && this.at === 0 ? 'Press Run it to follow the loop.' : s.note)}</p>`;
    if (lastStep && this.asked.size) {
      const right = [...this.asked.values()].filter(Boolean).length;
      say += `<p>You predicted ${right} of ${this.asked.size} checks correctly on your first try.</p>`;
    }
    this.$('.say').innerHTML = say;

    const vars = Object.entries(s.vars);
    this.$('.vars').innerHTML = vars.length ? vars.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') : '<p class="none">None yet</p>';
    const out = this.$('.out');
    out.textContent = s.out.length ? s.out.join('\n') : 'Nothing yet';
    out.classList.toggle('none', !s.out.length);

    const set = (name, off) => { const b = this.$(`[data-do=${name}]`); if (b) b.disabled = off; };
    set('next', this.invalid || lastStep || asking || !!this.timer);
    set('back', this.invalid || this.at === 0);
    set('reset', this.invalid || this.at === 0);
    set('play', !!this.invalid);
    this.$('[data-do=play]').textContent = this.timer ? 'Pause' : 'Run it';
    this.moveToken(move);
    if (lastStep && !s.stuck) this.onFinish();
  }

  moveToken(animate) {
    cancelAnimationFrame(this.frame);
    const token = this.$('.token');
    const s = this.steps[this.at];
    const prev = this.steps[this.at - 1];
    const node = this.$(`[data-node="${s.node}"] .shape`).getBBox();
    // The marker rests on the top edge of the symbol, where the arrow arrives
    const rest = () => { token.setAttribute('cx', 180); token.setAttribute('cy', node.y); };
    const edge = prev && this.$(`.edge[data-from="${prev.node}"][data-to="${s.node}"]`);
    if (!animate || !edge || matchMedia('(prefers-reduced-motion: reduce)').matches) { rest(); return; }
    const length = edge.getTotalLength();
    const time = Math.min(600, 220 + length);
    const began = performance.now();
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - began) / time));
      const pt = edge.getPointAtLength(length * (1 - (1 - k) ** 2));
      token.setAttribute('cx', pt.x);
      token.setAttribute('cy', pt.y);
      if (k < 1) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
}
