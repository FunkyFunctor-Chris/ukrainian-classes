// Shared lesson behaviour: tabs, click-to-hear, transliteration toggle, and the listening quiz.
// The quiz uses a top-level `const PAIRS = [{ q: [questions...], a: [answers...] }, ...]` defined by each lesson:
// every question in a group is answered by every answer in the same group, never by another group's.
(() => {
  const $ = id => document.getElementById(id);
  const player = new Audio();
  const play = src => { if (src) { player.src = src; player.play(); } };

  // Click-to-hear + lookup of audio clips by their Cyrillic text (clips come from generate_audio.py)
  const audio = {};
  document.querySelectorAll('.uk[data-audio]').forEach(el => {
    const c = el.cloneNode(true);
    c.querySelectorAll('.tr').forEach(n => n.remove());
    audio[c.textContent.trim()] = el.dataset.audio;
    el.addEventListener('click', () => play(el.dataset.audio));
  });

  // Transliteration: hidden by default, choice remembered per device
  const setTr = on => { $('trt').checked = on; document.body.classList.toggle('no-tr', !on); };
  setTr(localStorage.getItem('show-tr') === '1');
  $('trt').addEventListener('change', e => { setTr(e.target.checked); localStorage.setItem('show-tr', e.target.checked ? '1' : '0'); });

  // Tabs (#practice in the URL opens the quiz directly)
  const tabs = document.querySelectorAll('[data-tab]');
  const show = name => {
    tabs.forEach(b => b.classList.toggle('on', b.dataset.tab === name));
    document.querySelectorAll('section[id]').forEach(s => s.hidden = s.id !== name);
  };
  tabs.forEach(b => b.addEventListener('click', () => {
    show(b.dataset.tab);
    history.replaceState(null, '', '#' + b.dataset.tab);
  }));
  show(location.hash === '#practice' ? 'practice' : 'notes');

  // Listening quiz, with an optional second step: pick the English translation of the right phrase.
  // MEANINGS (optional, per lesson): { phrase: [correct English, trap, trap, trap, ...] }. Traps are mixed
  // with the meanings of the other phrases on the same side of the same group (e.g. other ages).
  const P = typeof PAIRS === 'undefined' ? null : PAIRS; // top-level const isn't on window
  const M = typeof MEANINGS === 'undefined' ? {} : MEANINGS;
  if (!P) return;
  P.flatMap(g => [...g.q, ...g.a]).forEach(t => {
    if (!audio[t]) console.warn('No audio for quiz phrase:', t);
    if (!M[t]) console.warn('No translation for quiz phrase:', t);
  });

  $('practice').innerHTML = `
    <label class="pq-opt"><input type="checkbox" id="pq-tr"> 🇬🇧 Переклад</label>
    <p class="pq-score" id="pq-score"></p>
    <p class="pq-task" id="pq-task">Слухай і обирай!</p>
    <div class="pq-prompt">
      <button id="pq-play">▶️ Почати</button>
      <button id="pq-show" hidden>👁</button>
    </div>
    <p class="pq-text" id="pq-text" hidden></p>
    <div id="pq-choices"></div>
    <button id="pq-next" hidden>Далі ➜</button>
    <p class="tr"><small>Слухай і обирай = listen and choose · Почати = start · Ще раз = again ·
      Обери відповідь / питання = choose the answer / question · Що це означає? = what does it mean? ·
      Переклад = translation · Правильно = correct · Ні = no · Далі = next · Рахунок = score ·
      Серія = streak · Рекорд = record</small></p>`;

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const KEY = 'best:' + location.pathname;
  const st = { ok: 0, n: 0, streak: 0, best: +localStorage.getItem(KEY) || 0 };
  let cur = null, lastPrompt = null;

  $('pq-tr').checked = localStorage.getItem('pq-tr') === '1';
  $('pq-tr').onchange = e => localStorage.setItem('pq-tr', e.target.checked ? '1' : '0');

  const score = () => $('pq-score').textContent =
    `Рахунок: ${st.ok} / ${st.n} · Серія: ${st.streak} 🔥 · Рекорд: ${st.best} 🏆`;

  // One question: `phrase` is what the replay button plays, `reply` the clip played after answering.
  function ask({ task, phrase, showText, options, correct, reply, then }) {
    cur = { phrase, correct, reply, then, done: false };
    $('pq-task').textContent = task;
    $('pq-play').textContent = '🔊 Ще раз';
    $('pq-show').hidden = showText;
    $('pq-text').textContent = phrase;
    $('pq-text').hidden = !showText;
    $('pq-next').hidden = true;
    $('pq-choices').replaceChildren(...shuffle(options).map(t => {
      const b = document.createElement('button');
      b.textContent = t;
      b.onclick = () => answer(b, t);
      return b;
    }));
    play(audio[phrase]);
  }

  function round() {
    let g, side, prompt;
    do {
      g = Math.floor(Math.random() * P.length);
      side = Math.random() < .5 ? 'q' : 'a';
      prompt = pick(P[g][side]);
    } while (prompt === lastPrompt);
    lastPrompt = prompt;
    const other = side === 'q' ? 'a' : 'q';
    const correct = pick(P[g][other]);
    const wrong = shuffle(P.map((_, i) => i).filter(i => i !== g)).slice(0, 3).map(i => pick(P[i][other]));
    ask({
      task: side === 'q' ? 'Обери відповідь' : 'Обери питання',
      phrase: prompt, showText: false, options: [correct, ...wrong], correct, reply: correct,
      then: () => $('pq-tr').checked && M[correct] ? translate(correct, P[g][other]) : round(),
    });
  }

  function translate(phrase, siblings) {
    const [en, ...traps] = M[phrase];
    const sib = siblings.filter(t => t !== phrase && M[t]).map(t => M[t][0]);
    const wrong = shuffle([...new Set([...traps, ...sib])].filter(t => t !== en)).slice(0, 3);
    ask({ task: 'Що це означає?', phrase, showText: true, options: [en, ...wrong], correct: en, then: round });
  }

  function answer(btn, text) {
    if (cur.done) return;
    cur.done = true;
    const good = text === cur.correct;
    st.n++;
    if (good) { st.ok++; st.streak++; } else { st.streak = 0; }
    st.best = Math.max(st.best, st.streak);
    localStorage.setItem(KEY, st.best);
    $('pq-choices').querySelectorAll('button').forEach(b => {
      b.disabled = true;
      if (b.textContent === cur.correct) b.classList.add('ok');
    });
    if (!good) btn.classList.add('bad');
    $('pq-task').textContent = good ? 'Правильно! 🎉' : 'Ні 😕';
    $('pq-text').hidden = false;
    $('pq-next').hidden = false;
    score();
    play(audio[cur.reply]);
  }

  $('pq-play').onclick = () => cur ? play(audio[cur.phrase]) : round();
  $('pq-show').onclick = () => $('pq-text').hidden = !$('pq-text').hidden;
  $('pq-next').onclick = () => cur.then();
  score();
})();
