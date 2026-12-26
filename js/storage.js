// Saves scores and progress in this browser. If the browser blocks storage,
// everything still works but is forgotten when the page closes.
const Store = (() => {
  const KEY = 'arm.v1';
  const MAX_SCORES = 500;
  let works = true;
  let data = { scores: [], done: [] };

  const goodScore = (s) => s && typeof s.name === 'string' && Number.isFinite(s.score) &&
    Number.isFinite(s.total) && s.total > 0 && !Number.isNaN(Date.parse(s.at));

  function read() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw) {
        data = {
          scores: Array.isArray(raw.scores) ? raw.scores.filter(goodScore) : [],
          done: Array.isArray(raw.done) ? raw.done : [],
        };
      }
    } catch (e) {
      if (!(e instanceof SyntaxError)) works = false;
    }
  }

  function write() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      works = false;
    }
    return works;
  }

  const rank = (a, b) => b.score / b.total - a.score / a.total || new Date(a.at) - new Date(b.at);

  read();
  return {
    get works() { return works; },
    scores() { return [...data.scores].sort(rank); },
    addScore(entry) {
      read(); // another tab may have saved a score since
      data.scores = [...data.scores, entry].sort(rank).slice(0, MAX_SCORES);
      return write();
    },
    clearScores() { read(); data.scores = []; write(); },
    done: (id) => data.done.includes(id),
    markDone(id) { read(); if (!data.done.includes(id)) { data.done.push(id); write(); } },
  };
})();
