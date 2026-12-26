// Pages and navigation. Each page is a function that fills <main>.
const main = document.getElementById('main');
const $ = (s, el = main) => el.querySelector(s);
const $$ = (s, el = main) => [...el.querySelectorAll(s)];

function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const percent = (s) => Math.round((s.score / s.total) * 100);
const pre = (text) => `<pre class="pseudo">${esc(text)}</pre>`;

/* Home */
function homePage() {
  const best = Store.scores()[0];
  const practised = PRACTICE_IDS.filter(Store.done).length;
  main.innerHTML = `
    <section class="hero">
      <h1>Watch a loop run, then write your own</h1>
      <p class="lead">Learn the WHILE and REPEAT UNTIL loops in Form One Computing. Change the last number and see how many times this loop goes round.</p>
      <div id="hero-run"></div>
    </section>
    <section class="route" aria-labelledby="route-h">
      <h2 id="route-h">Your route</h2>
      <div class="route-flow">
        <a class="stop" href="#/learn"><strong>Learn</strong><span>${Store.done('learn') ? 'Lesson read' : 'One short lesson'}</span></a>
        <a class="stop" href="#/practice"><strong>Practice</strong><span>${practised} of ${PRACTICE_IDS.length} activities done</span></a>
        <a class="stop key" href="#/quiz"><strong>Quiz</strong><span>${QUIZ_LENGTH} questions</span></a>
        <a class="stop" href="#/leaderboard"><strong>Leaderboard</strong><span>${best ? `Top score ${percent(best)}%` : 'No scores yet'}</span></a>
      </div>
      <p class="again">Scored less than 80%? Go back to Learn and go round again.</p>
    </section>`;
  const hero = new Runner($('#hero-run'), PROGRAMS[0], { simple: true });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) hero.play();
}

/* Learn */
function learnPage() {
  const whileCode = 'SET count TO 6\nWHILE count ≤ 5 DO\n  OUTPUT count\n  count ← count + 1\nEND WHILE';
  const repeatCode = 'SET count TO 6\nREPEAT\n  OUTPUT count\n  count ← count + 1\nUNTIL count > 5';
  main.innerHTML = `
    <article class="lesson">
      <h1>Learn about loops</h1>
      <p class="lead">A loop repeats a set of instructions, so you write them once instead of many times. It is also called repetition or iteration.</p>

      <h2>Why use a loop?</h2>
      <p>Imagine telling a robot to count from 1 to 100. Without a loop, you need 100 instructions. With a loop, you need one idea: keep saying the next number until you reach 100.</p>
      <p>You already use loops every day:</p>
      <ul>
        <li><b>WHILE</b> there are dirty dishes, wash a dish.</li>
        <li><b>REPEAT</b> stirring the soup <b>UNTIL</b> it boils.</li>
      </ul>

      <h2>The WHILE loop</h2>
      <p>WHILE checks its condition <b>before</b> each time round. If the condition is true, it goes in. If it is false, it leaves the loop.</p>
      ${pre('SET count TO 1\nWHILE count ≤ 5 DO\n  OUTPUT count\n  count ← count + 1\nEND WHILE')}
      <p>This shows 1, 2, 3, 4 and 5. When count becomes 6, the condition is false and the loop stops.</p>

      <h2>The REPEAT UNTIL loop</h2>
      <p>REPEAT UNTIL checks its condition <b>after</b> each time round. If the condition is false, it goes round again. If it is true, it stops.</p>
      ${pre('SET count TO 1\nREPEAT\n  OUTPUT count\n  count ← count + 1\nUNTIL count > 5')}
      <p>This also shows 1, 2, 3, 4 and 5. Notice that the condition is the opposite of the one in the WHILE loop.</p>

      <h2>Spot the difference</h2>
      <p>What happens if count starts at 6?</p>
      <div class="pair">
        <div>${pre(whileCode)}<p><b>Shows nothing.</b> 6 ≤ 5 is false at the first check, so it never goes in.</p></div>
        <div>${pre(repeatCode)}<p><b>Shows 6.</b> It runs once before the first check, then stops.</p></div>
      </div>

      <h2>Flowchart symbols</h2>
      <dl class="symbols">
        ${Object.entries(SYMBOLS).map(([k, s]) => `<div>${symbolIcon(k)}<dt>${s.name}</dt><dd>${s.job}</dd></div>`).join('')}
      </dl>
      <p>A loop appears where an arrow goes <b>back up</b> to an earlier step. The diamond decides whether to follow it.</p>

      <h2>Stay out of infinite loops</h2>
      <p>If the condition can never change, the loop never ends. Here, count stays at 1 forever:</p>
      ${pre('SET count TO 1\nWHILE count ≤ 5 DO\n  OUTPUT count\nEND WHILE')}
      <p>The missing line is <code>count ← count + 1</code>. Always check that something inside the loop moves it closer to stopping.</p>

      <p class="next"><a class="btn" href="#/practice">Start practising</a></p>
    </article>`;
  $('.next a').addEventListener('click', () => Store.markDone('learn'));
}

/* Practice */
const PRACTICE_IDS = [...PROGRAMS.map((p) => `run-${p.id}`), ...PUZZLES.map((_, i) => `order-${i}`), 'symbols'];

function practicePage(tab = 'run', item = 0) {
  const tabs = [['run', 'Run a flowchart'], ['order', 'Put lines in order'], ['symbols', 'Choose the symbol']];
  if (!tabs.some(([id]) => id === tab)) tab = 'run';
  main.innerHTML = `
    <h1>Practice</h1>
    <nav class="tabs" aria-label="Practice activities">
      ${tabs.map(([id, t]) => `<a href="#/practice/${id}" ${id === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}
    </nav>
    <div id="activity"></div>`;
  const box = $('#activity');
  if (tab === 'run') runActivity(box, item);
  else if (tab === 'order') orderActivity(box, item);
  else symbolActivity(box);
}

function picker(tab, titles, chosen, prefix) {
  return `<ul class="picker">${titles.map((t, i) => `<li><a href="#/practice/${tab}/${i}" ${i === chosen ? 'aria-current="page"' : ''}>${esc(t)}${Store.done(prefix(i)) ? ' <span class="tick">Done</span>' : ''}</a></li>`).join('')}</ul>`;
}

function finished(id) {
  Store.markDone(id);
  const chip = $('.picker [aria-current]');
  if (!$('.tick', chip)) chip.insertAdjacentHTML('beforeend', ' <span class="tick">Done</span>');
}

function runActivity(box, i) {
  const p = PROGRAMS[i] || PROGRAMS[0];
  i = PROGRAMS.indexOf(p);
  box.innerHTML = `${picker('run', PROGRAMS.map((x) => x.title), i, (n) => `run-${PROGRAMS[n].id}`)}
    <h2>${esc(p.title)} with ${p.loop}</h2>
    <p>${esc(p.about)} Go step by step, and predict each YES or NO.</p>
    <div id="run"></div>`;
  new Runner($('#run'), p, { onFinish: () => finished(`run-${p.id}`) });
}

function orderActivity(box, i) {
  const puzzle = PUZZLES[i] || PUZZLES[0];
  i = PUZZLES.indexOf(puzzle);
  const n = puzzle.lines.length;
  let pool = shuffled(puzzle.lines.map((_, k) => k));
  if (pool.every((v, k) => v === k)) pool.reverse();
  const start = [...pool];
  let answer = [];
  let result = null;

  box.innerHTML = `${picker('order', PUZZLES.map((x) => x.title), i, (k) => `order-${k}`)}
    <h2>${esc(puzzle.title)}</h2>
    <p>Choose the lines in the order they should run. To take a line back, choose it in your answer.</p>
    <div class="pair order">
      <div><h3>Lines to use</h3><ul class="lines" id="pool"></ul></div>
      <div><h3>Your answer</h3><ol class="lines" id="answer"></ol></div>
    </div>
    <div class="controls"><button class="btn" id="check">Check my answer</button><button class="btn plain" id="clear">Start again</button></div>
    <div class="say" id="verdict" aria-live="polite"></div>`;

  const lineButton = (k) => `<li><button data-line-id="${k}">${esc(puzzle.lines[k])}</button></li>`;
  const draw = () => {
    $('#pool').innerHTML = pool.map(lineButton).join('') || '<li class="none">All lines used</li>';
    $('#answer').innerHTML = answer.map(lineButton).join('') || '<li class="none">Choose the first line</li>';
    $('#check').disabled = answer.length < n;
    $('#clear').disabled = !answer.length;
    $('#verdict').innerHTML = result ? `<p class="${result.ok ? 'good' : 'bad'}">${esc(result.text)}</p>` : `<p>${answer.length} of ${n} lines placed.</p>`;
  };
  const move = (from, to) => (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = Number(b.dataset.lineId);
    const wasIn = from();
    wasIn.splice(wasIn.indexOf(k), 1);
    to().push(k);
    result = null;
    draw();
    // keep keyboard users in the list they were using
    ($(`#${e.currentTarget.id} button`) || $('#check')).focus();
  };
  $('#pool').addEventListener('click', move(() => pool, () => answer));
  $('#answer').addEventListener('click', move(() => answer, () => pool));
  $('#clear').addEventListener('click', () => { pool = [...start]; answer = []; result = null; draw(); });
  $('#check').addEventListener('click', () => {
    const rights = [puzzle.lines.map((_, k) => k), ...(puzzle.also || [])];
    // compare with whichever right order the student got furthest along
    const matched = Math.max(...rights.map((r) => { const d = r.findIndex((k, x) => k !== answer[x]); return d < 0 ? n : d; }));
    if (matched === n) {
      finished(`order-${i}`);
      result = { ok: true, text: 'Correct. The algorithm works in this order.' };
    } else {
      result = { ok: false, text: `Not quite. ${matched === 0 ? 'Look again at the first line.' : `The first ${matched === 1 ? 'line is' : `${matched} lines are`} right. Look again at line ${matched + 1}.`}` };
    }
    draw();
  });
  draw();
}

function symbolActivity(box) {
  const tasks = shuffled(SYMBOL_TASKS);
  let at = 0, right = 0;
  const ask = () => {
    if (at === tasks.length) {
      Store.markDone('symbols');
      box.innerHTML = `<h2>You chose ${right} of ${tasks.length} symbols correctly</h2>
        <p>${right === tasks.length ? 'You know all four symbols.' : 'Read about the symbols in Learn, or try again.'}</p>
        <div class="controls"><button class="btn" id="redo">Try again</button><a class="btn plain" href="#/quiz">Go to the quiz</a></div>`;
      $('#redo').addEventListener('click', () => symbolActivity(box));
      return;
    }
    const [text, kind, why] = tasks[at];
    box.innerHTML = `<p class="count">Step ${at + 1} of ${tasks.length}</p>
      <h2>Which symbol does this step go in?</h2>
      ${pre(text)}
      <div class="symbol-choices">${Object.entries(SYMBOLS).map(([k, s]) => `<button data-kind="${k}">${symbolIcon(k)}<span>${s.name}</span></button>`).join('')}</div>
      <div class="say" aria-live="polite"></div>`;
    $$('[data-kind]').forEach((b) => b.addEventListener('click', () => {
      const ok = b.dataset.kind === kind;
      if (ok) right += 1;
      $$('[data-kind]').forEach((x) => {
        x.disabled = true;
        x.classList.toggle('right', x.dataset.kind === kind);
        x.classList.toggle('wrong', x === b && !ok);
      });
      $('.say').innerHTML = `<p class="${ok ? 'good' : 'bad'}">${ok ? 'Correct.' : `It is ${SYMBOLS[kind].name.toLowerCase()}.`} ${esc(why)}</p><button class="btn" id="go">${at + 1 < tasks.length ? 'Next' : 'See how you did'}</button>`;
      $('#go').addEventListener('click', () => { at += 1; ask(); });
      $('#go').focus();
    }));
  };
  ask();
}

/* Quiz: every visit is a new attempt and asks for a name */
function quizPage() {
  main.innerHTML = `
    <div class="narrow">
      <h1>Quiz</h1>
      <p class="lead">${QUIZ_LENGTH} questions about loops. You see the answer after each one.</p>
      <form id="start" novalidate>
        <div class="field">
          <label for="name">Your name</label>
          <input id="name" type="text" maxlength="24" autocomplete="off" aria-describedby="name-error">
          <p class="hint error" id="name-error" role="alert"></p>
        </div>
        <button class="btn">Start quiz</button>
      </form>
    </div>`;
  $('#start').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#name').value.trim().replace(/\s+/g, ' ');
    if (!name) {
      $('#name-error').textContent = 'Type your name to start.';
      $('#name').focus();
      return;
    }
    runQuiz(name);
  });
}

function runQuiz(name) {
  const questions = shuffled(QUESTIONS).slice(0, QUIZ_LENGTH)
    .map((q) => ({ ...q, choices: shuffled(q.options.map((text, i) => ({ text, right: i === q.answer }))) }));
  const total = questions.length;
  const missed = [];
  let at = 0, score = 0;

  const ask = () => {
    const q = questions[at];
    main.innerHTML = `
      <div class="narrow">
        <p class="count">${esc(name)}, question ${at + 1} of ${total}</p>
        <progress max="${total}" value="${at}" aria-label="Quiz progress"></progress>
        <h1 class="question" tabindex="-1">${esc(q.q)}</h1>
        ${q.snippet ? pre(q.snippet) : ''}
        <div class="options ${q.code ? 'codes' : ''}">${q.choices.map((c, i) => `<button data-i="${i}">${esc(c.text)}</button>`).join('')}</div>
        <div class="say" aria-live="polite"></div>
      </div>`;
    $('.question').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    $$('.options button').forEach((b) => b.addEventListener('click', () => {
      const chosen = q.choices[b.dataset.i];
      if (chosen.right) score += 1; else missed.push({ q, chosen: chosen.text });
      $$('.options button').forEach((x, i) => {
        x.disabled = true;
        if (q.choices[i].right) x.classList.add('right');
        else if (x === b) x.classList.add('wrong');
      });
      $('.say').innerHTML = `<p class="${chosen.right ? 'good' : 'bad'}">${chosen.right ? 'Correct.' : 'Not quite.'} ${esc(q.why)}</p><button class="btn" id="go">${at + 1 < total ? 'Next question' : 'See my result'}</button>`;
      $('#go').addEventListener('click', () => { at += 1; if (at < total) ask(); else finish(); });
      $('#go').focus({ preventScroll: true });
      $('#go').scrollIntoView({ block: 'nearest' });
    }));
  };

  const finish = () => {
    const entry = { name, score, total, at: new Date().toISOString() };
    const saved = Store.addScore(entry);
    const p = percent(entry);
    const grade = p >= 90 ? 'A+' : p >= 80 ? 'A' : p >= 70 ? 'B' : p >= 60 ? 'C' : 'D';
    const words = p >= 80 ? 'You understand loops well.' : p >= 60 ? 'Good start. Look at the questions you missed, then try again.' : 'Read the lesson and practise a flowchart, then try again.';
    main.innerHTML = `
      <div class="narrow">
        <h1 tabindex="-1">${esc(name)}, you got ${score} of ${total}</h1>
        <p class="lead">${p}%, grade ${grade}. ${words}</p>
        <p>${saved ? 'Your score is on the leaderboard for this device.' : 'This browser is blocking storage, so your score will disappear when you close the page.'}</p>
        <div class="controls"><a class="btn" href="#/leaderboard">See the leaderboard</a><button class="btn plain" id="again">Start a new quiz</button>${p < 80 ? '<a class="btn plain" href="#/learn">Read the lesson</a>' : ''}</div>
        ${missed.length ? `<h2>Questions you missed</h2><ul class="missed">${missed.map(({ q, chosen }) => {
          const show = (t) => (q.code ? pre(t) : `<b>${esc(t)}</b>`);
          return `<li><h3>${esc(q.q)}</h3>${q.snippet ? pre(q.snippet) : ''}<div>You chose: ${show(chosen)}</div><div>Correct answer: ${show(q.options[q.answer])}</div><p>${esc(q.why)}</p></li>`;
        }).join('')}</ul>` : ''}
      </div>`;
    $('#again').addEventListener('click', quizPage);
    $('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  ask();
}

/* Leaderboard */
function leaderboardPage() {
  const all = Store.scores();
  main.innerHTML = `
    <div class="narrow">
      <h1>Leaderboard</h1>
      ${all.length ? `
        <p class="lead">The best ${Math.min(10, all.length)} of ${all.length} ${all.length === 1 ? 'score' : 'scores'} saved on this device.</p>
        <table>
          <thead><tr><th scope="col">Place</th><th scope="col">Name</th><th scope="col">Score</th><th scope="col" class="date">Date</th></tr></thead>
          <tbody>${all.slice(0, 10).map((s, i) => `<tr><td>${i + 1}</td><td class="name">${esc(s.name)}</td><td>${s.score}/${s.total} <span class="pc">${percent(s)}%</span></td><td class="date">${esc(new Date(s.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}</td></tr>`).join('')}</tbody>
        </table>
        <div class="controls"><a class="btn" href="#/quiz">Take the quiz</a><button class="btn plain" id="clear">Delete all scores</button></div>
        <div id="confirm"></div>`
      : '<p class="lead">No scores yet. Take the quiz to be the first.</p><a class="btn" href="#/quiz">Take the quiz</a>'}
    </div>`;
  const clear = $('#clear');
  if (clear) clear.addEventListener('click', () => {
    $('#confirm').innerHTML = `<p>Delete all ${all.length} scores on this device? You cannot get them back.</p><div class="controls"><button class="btn danger" id="yes">Delete all scores</button><button class="btn plain" id="no">Keep them</button></div>`;
    $('#yes').addEventListener('click', () => { Store.clearScores(); leaderboardPage(); $('h1').focus(); });
    $('#no').addEventListener('click', () => { $('#confirm').innerHTML = ''; clear.focus(); });
    $('#no').focus();
  });
}

/* Navigation */
const PAGES = {
  '': ['', homePage],
  learn: ['Learn', learnPage],
  practice: ['Practice', practicePage],
  quiz: ['Quiz', quizPage],
  leaderboard: ['Leaderboard', leaderboardPage],
};

function route(first) {
  const [name, tab, item] = location.hash.replace(/^#\/?/, '').split('/');
  const known = Object.hasOwn(PAGES, name) ? name : '';
  const [title, page] = PAGES[known];
  document.title = title ? `${title} | Algorithm Repetition Master` : 'Algorithm Repetition Master';
  document.querySelectorAll('.top nav a').forEach((a) => {
    if (a.getAttribute('href') === `#/${known}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  page(tab, Number(item) || 0);
  if (first !== true) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
}

document.querySelector('.skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });
window.addEventListener('hashchange', route);
route(true);
