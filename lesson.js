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

  $('trt').addEventListener('change', e => document.body.classList.toggle('no-tr', !e.target.checked));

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

  // Listening quiz
  const P = typeof PAIRS === 'undefined' ? null : PAIRS; // top-level const isn't on window
  if (!P) return;
  P.flatMap(g => [...g.q, ...g.a]).filter(t => !audio[t]).forEach(t => console.warn('No audio for quiz phrase:', t));

  $('practice').innerHTML = `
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
      Обери відповідь / питання = choose the answer / question · Правильно = correct · Ні = no ·
      Далі = next · Рахунок = score · Серія = streak · Рекорд = record</small></p>`;

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const KEY = 'best:' + location.pathname;
  const st = { ok: 0, n: 0, streak: 0, best: +localStorage.getItem(KEY) || 0 };
  let cur = null;

  const score = () => $('pq-score').textContent =
    `Рахунок: ${st.ok} / ${st.n} · Серія: ${st.streak} 🔥 · Рекорд: ${st.best} 🏆`;

  function next() {
    let g, side, prompt;
    do {
      g = Math.floor(Math.random() * P.length);
      side = Math.random() < .5 ? 'q' : 'a';
      prompt = pick(P[g][side]);
    } while (cur && prompt === cur.prompt);
    const other = side === 'q' ? 'a' : 'q';
    const correct = pick(P[g][other]);
    const wrong = shuffle(P.map((_, i) => i).filter(i => i !== g)).slice(0, 3).map(i => pick(P[i][other]));
    cur = { prompt, correct, done: false };

    $('pq-task').textContent = side === 'q' ? 'Обери відповідь' : 'Обери питання';
    $('pq-play').textContent = '🔊 Ще раз';
    $('pq-show').hidden = false;
    $('pq-text').textContent = prompt;
    $('pq-text').hidden = true;
    $('pq-next').hidden = true;
    $('pq-choices').replaceChildren(...shuffle([correct, ...wrong]).map(t => {
      const b = document.createElement('button');
      b.textContent = t;
      b.onclick = () => answer(b, t);
      return b;
    }));
    play(audio[prompt]);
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
    play(audio[cur.correct]);
  }

  $('pq-play').onclick = () => cur ? play(audio[cur.prompt]) : next();
  $('pq-show').onclick = () => $('pq-text').hidden = !$('pq-text').hidden;
  $('pq-next').onclick = next;
  score();
})();
