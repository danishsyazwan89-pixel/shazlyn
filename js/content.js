// All teaching content: example algorithms, puzzles and quiz questions.
// To add a quiz question, add an entry to QUESTIONS. `answer` is the position of
// the right option, counting from 0. Options are shuffled when shown.

const PROGRAMS = [
  {
    id: 'count',
    title: 'Count up',
    loop: 'WHILE',
    about: 'Shows each number from 1 up to the last number you choose.',
    input: { label: 'Last number', type: 'number', min: 0, max: 10, value: 5, hint: 'Try 0. The loop will not run at all.' },
    lines: [
      ['set', 'SET count TO 1'],
      ['check', 'WHILE count ≤ {n} DO'],
      ['show', '  OUTPUT count'],
      ['add', '  count ← count + 1'],
      [null, 'END WHILE'],
    ],
    chart: {
      before: [['set', 'process', 'count = 1']],
      top: [],
      check: ['check', 'count ≤ {n}?'],
      bottom: [['show', 'io', 'OUTPUT count'], ['add', 'process', 'count = count + 1']],
      after: [],
      again: 'YES',
    },
    run(n, t) {
      let count = 1;
      t.step('set', { count }, 'count starts at 1.');
      for (;;) {
        const go = count <= n;
        t.check({ count }, go ? 'YES' : 'NO', `Is ${count} ≤ ${n}?`, `${count} ≤ ${n} is ${go}, so the answer is ${go ? 'YES' : 'NO'}.`);
        if (!go) break;
        t.step('show', { count }, `Show the value of count, which is ${count}.`, String(count));
        count += 1;
        t.step('add', { count }, `Add 1 to count. It is now ${count}.`);
      }
    },
  },
  {
    id: 'sum',
    title: 'Add up numbers',
    loop: 'WHILE',
    about: 'Adds 1 + 2 + 3 and so on, up to the last number you choose.',
    input: { label: 'Last number', type: 'number', min: 0, max: 10, value: 4, hint: 'Choose 10 to add all the numbers from 1 to 10.' },
    lines: [
      ['sum0', 'SET sum TO 0'],
      ['set', 'SET count TO 1'],
      ['check', 'WHILE count ≤ {n} DO'],
      ['plus', '  sum ← sum + count'],
      ['add', '  count ← count + 1'],
      [null, 'END WHILE'],
      ['show', 'OUTPUT sum'],
    ],
    chart: {
      before: [['sum0', 'process', 'sum = 0'], ['set', 'process', 'count = 1']],
      top: [],
      check: ['check', 'count ≤ {n}?'],
      bottom: [['plus', 'process', 'sum = sum + count'], ['add', 'process', 'count = count + 1']],
      after: [['show', 'io', 'OUTPUT sum']],
      again: 'YES',
    },
    run(n, t) {
      let sum = 0;
      t.step('sum0', { sum }, 'sum starts at 0.');
      let count = 1;
      t.step('set', { sum, count }, 'count starts at 1.');
      for (;;) {
        const go = count <= n;
        t.check({ sum, count }, go ? 'YES' : 'NO', `Is ${count} ≤ ${n}?`, `${count} ≤ ${n} is ${go}, so the answer is ${go ? 'YES' : 'NO'}.`);
        if (!go) break;
        const old = sum;
        sum += count;
        t.step('plus', { sum, count }, `Add count to sum: ${old} + ${count} = ${sum}.`);
        count += 1;
        t.step('add', { sum, count }, `Add 1 to count. It is now ${count}.`);
      }
      t.step('show', { sum, count }, `Show the total, which is ${sum}.`, String(sum));
    },
  },
  {
    id: 'password',
    title: 'Check a password',
    loop: 'REPEAT UNTIL',
    about: 'Keeps asking for a password until it is correct. The correct password is 1234.',
    input: { label: 'Passwords to try, with commas between them', type: 'list', value: '0000, 1111, 1234', hint: 'Leave out 1234 to see what happens.' },
    lines: [
      ['set', 'SET correctPassword TO "1234"'],
      [null, 'REPEAT'],
      ['ask', '  INPUT userPassword'],
      ['check', 'UNTIL userPassword = correctPassword'],
      ['show', 'OUTPUT "Access granted"'],
    ],
    chart: {
      before: [['set', 'process', 'correctPassword|= "1234"']],
      top: [['ask', 'io', 'INPUT|userPassword']],
      check: ['check', 'userPassword =|correctPassword?'],
      bottom: [],
      after: [['show', 'io', 'OUTPUT|"Access granted"']],
      again: 'NO',
    },
    run(tries, t) {
      const correctPassword = '1234';
      t.step('set', { correctPassword }, 'The correct password is stored.');
      for (const userPassword of tries) {
        const v = { correctPassword, userPassword };
        t.step('ask', v, `The user types ${userPassword}.`);
        const ok = userPassword === correctPassword;
        t.check(v, ok ? 'YES' : 'NO', `Is "${userPassword}" the same as "1234"?`,
          ok ? 'They are the same, so the answer is YES and the loop stops.' : 'They are different, so the answer is NO and the loop repeats.');
        if (ok) {
          t.step('show', v, 'The loop has ended, so show the message.', 'Access granted');
          return;
        }
      }
      t.stuck('ask', 'There are no more passwords to try, so the loop is still waiting for the correct one. A loop only ends when its condition is met.');
    },
  },
  {
    id: 'table',
    title: 'Times table',
    loop: 'REPEAT UNTIL',
    about: 'Shows the first five lines of a times table.',
    input: { label: 'Which times table?', type: 'number', min: 1, max: 12, value: 7, hint: 'The check comes after the output, so this loop always runs at least once.' },
    lines: [
      ['set', 'SET i TO 1'],
      [null, 'REPEAT'],
      ['show', '  OUTPUT {n} × i'],
      ['add', '  i ← i + 1'],
      ['check', 'UNTIL i > 5'],
    ],
    chart: {
      before: [['set', 'process', 'i = 1']],
      top: [['show', 'io', 'OUTPUT {n} × i'], ['add', 'process', 'i = i + 1']],
      check: ['check', 'i > 5?'],
      bottom: [],
      after: [],
      again: 'NO',
    },
    run(n, t) {
      let i = 1;
      t.step('set', { i }, 'i starts at 1.');
      for (;;) {
        t.step('show', { i }, `Work out ${n} × ${i} and show it.`, `${n} × ${i} = ${n * i}`);
        i += 1;
        t.step('add', { i }, `Add 1 to i. It is now ${i}.`);
        const stop = i > 5;
        t.check({ i }, stop ? 'YES' : 'NO', `Is ${i} > 5?`,
          stop ? `${i} > 5 is true, so the answer is YES and the loop stops.` : `${i} > 5 is false, so the answer is NO and the loop repeats.`);
        if (stop) break;
      }
    },
  },
];

// `also` lists other orders that work just as well.
const PUZZLES = [
  {
    title: 'Show the numbers 1 to 5',
    lines: ['SET count TO 1', 'WHILE count ≤ 5 DO', '  OUTPUT count', '  count ← count + 1', 'END WHILE'],
  },
  {
    title: 'Count down from 10 to 1',
    lines: ['SET count TO 10', 'REPEAT', '  OUTPUT count', '  count ← count - 1', 'UNTIL count = 0'],
  },
  {
    title: 'Add the numbers 1 to 10, then show the total',
    lines: ['SET sum TO 0', 'SET count TO 1', 'WHILE count ≤ 10 DO', '  sum ← sum + count', '  count ← count + 1', 'END WHILE', 'OUTPUT sum'],
    also: [[1, 0, 2, 3, 4, 5, 6]],
  },
  {
    title: 'Ask for a password until it is correct',
    lines: ['SET correctPassword TO "1234"', 'REPEAT', '  INPUT userPassword', 'UNTIL userPassword = correctPassword', 'OUTPUT "Access granted"'],
  },
];

const SYMBOLS = {
  terminal: { name: 'Start or end', job: 'Marks where the algorithm begins and finishes.' },
  process: { name: 'Process', job: 'Does something, such as a calculation or setting a value.' },
  io: { name: 'Input or output', job: 'Takes in data or shows a result.' },
  decision: { name: 'Decision', job: 'Asks a YES or NO question. This is what makes a loop repeat or stop.' },
};

const SYMBOL_TASKS = [
  ['START', 'terminal', 'Every flowchart begins with a rounded shape.'],
  ['SET sum TO 0', 'process', 'Setting a value is an action, so it goes in a rectangle.'],
  ['INPUT userPassword', 'io', 'Data comes in from the user, so it goes in a parallelogram.'],
  ['count ≤ 10?', 'decision', 'It is a YES or NO question, so it goes in a diamond.'],
  ['count = count + 1', 'process', 'A calculation is an action, so it goes in a rectangle.'],
  ['OUTPUT sum', 'io', 'A result goes out to the user, so it goes in a parallelogram.'],
  ['userPassword = correctPassword?', 'decision', 'It checks a condition with two answers, so it goes in a diamond.'],
  ['END', 'terminal', 'Every flowchart finishes with a rounded shape.'],
];

const QUIZ_LENGTH = 10;

const QUESTIONS = [
  { q: 'What is a repetition structure in algorithms?', options: ['A way to make one decision', 'A control structure that repeats a set of instructions', 'A method to store data', 'A way to define variables'], answer: 1, why: 'A repetition structure, or loop, lets a set of instructions run many times.' },
  { q: 'Which pseudocode keyword starts a loop?', options: ['IF', 'WHILE', 'INPUT', 'OUTPUT'], answer: 1, why: 'WHILE repeats its instructions for as long as a condition is true.' },
  { q: 'Which flowchart shape shows a decision or condition?', options: ['Rectangle', 'Diamond', 'Oval', 'Parallelogram'], answer: 1, why: 'A diamond holds a question with two answers, such as YES and NO.' },
  { q: 'When does a REPEAT UNTIL loop stop?', options: ['After it has run once', 'It never stops', 'When its condition becomes true', 'When its condition becomes false'], answer: 2, why: 'REPEAT UNTIL keeps going until its condition becomes true.' },
  { q: 'Which pseudocode shows the numbers 1 to 5?', code: true, options: ['SET count TO 1\nIF count ≤ 5 THEN\n  OUTPUT count\nEND IF', 'SET count TO 1\nWHILE count ≤ 5 DO\n  OUTPUT count\n  count ← count + 1\nEND WHILE', 'SET count TO 5\nWHILE count ≤ 5 DO\n  OUTPUT count\n  count ← count + 1\nEND WHILE', 'SET count TO 1\nWHILE count < 5 DO\n  OUTPUT count\n  count ← count + 1\nEND WHILE'], answer: 1, why: 'It starts at 1, shows each number, adds 1, and stops after 5. Using < 5 would stop after 4.' },
  { q: 'What is an infinite loop?', options: ['A loop that runs very fast', 'A loop that never ends', 'A loop that runs exactly 10 times', 'A loop that runs only once'], answer: 1, why: 'An infinite loop never meets the condition that would stop it.' },
  { q: 'What do the arrows in a flowchart show?', options: ['Where data is stored', 'The order the steps are followed', 'What the user types in', 'What appears on the screen'], answer: 1, why: 'Arrows show the direction you follow from one step to the next.' },
  { q: 'Which shape marks the start and end of a flowchart?', options: ['Rectangle', 'Diamond', 'Oval or rounded rectangle', 'Parallelogram'], answer: 2, why: 'Ovals or rounded rectangles mark where the algorithm starts and ends.' },
  { q: 'Which shape is used for INPUT and OUTPUT?', options: ['Rectangle', 'Diamond', 'Oval', 'Parallelogram'], answer: 3, why: 'A parallelogram shows data coming in or going out.' },
  { q: 'Which loop always runs at least once?', options: ['WHILE', 'REPEAT UNTIL', 'Both of them', 'Neither of them'], answer: 1, why: 'REPEAT UNTIL runs its instructions first and checks the condition afterwards.' },
  { q: 'How many numbers does this show?', snippet: 'SET count TO 6\nWHILE count ≤ 5 DO\n  OUTPUT count\n  count ← count + 1\nEND WHILE', options: ['0', '1', '5', '6'], answer: 0, why: '6 ≤ 5 is false at the first check, so the loop never runs.' },
  { q: 'What does this show?', snippet: 'SET sum TO 0\nSET count TO 1\nWHILE count ≤ 3 DO\n  sum ← sum + count\n  count ← count + 1\nEND WHILE\nOUTPUT sum', options: ['3', '4', '6', '10'], answer: 2, why: 'The loop adds 1 + 2 + 3, which is 6.' },
  { q: 'Why does this loop never end?', snippet: 'SET count TO 1\nWHILE count ≤ 5 DO\n  OUTPUT count\nEND WHILE', options: ['count starts at the wrong number', 'count never changes', 'OUTPUT is not allowed in a loop', 'It should show count twice'], answer: 1, why: 'count stays at 1, so count ≤ 5 is always true. It needs count ← count + 1.' },
  { q: 'What is the last number this shows?', snippet: 'SET count TO 1\nREPEAT\n  OUTPUT count\n  count ← count + 1\nUNTIL count > 4', options: ['3', '4', '5', '1'], answer: 1, why: 'After showing 4, count becomes 5. 5 > 4 is true, so the loop stops.' },
  { q: 'When does a WHILE loop check its condition?', options: ['Before each time round', 'After each time round', 'Only at the very end', 'It does not check a condition'], answer: 0, why: 'WHILE checks first, so its instructions may never run.' },
];
