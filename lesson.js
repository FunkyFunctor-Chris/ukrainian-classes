// Shared lesson behaviour: tabs, click-to-hear, transliteration toggle, and the listening quiz.
// Quiz data: each quiz-NNN.js pushes { pairs: [{ q: [questions...], a: [answers...] }, ...], meanings } onto
// window.QUIZ; a page loads its own lesson's file and all earlier ones (cumulative game), its own last.
// Every question in a group is answered by every answer in the same group, never by another group's.
(async () => {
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

  // Tabs (the tab's name in the URL opens it directly, e.g. #practice)
  const tabs = document.querySelectorAll('[data-tab]');
  const show = name => {
    tabs.forEach(b => b.classList.toggle('on', b.dataset.tab === name));
    document.querySelectorAll('section[id]').forEach(s => s.hidden = s.id !== name);
  };
  tabs.forEach(b => b.addEventListener('click', () => {
    show(b.dataset.tab);
    history.replaceState(null, '', '#' + b.dataset.tab);
  }));
  show([...tabs].map(b => b.dataset.tab).find(t => '#' + t === location.hash) || 'notes');

  // Listening quiz, with an optional second step: pick the English translation of the right phrase.
  // meanings (optional, per lesson): { phrase: [correct English, trap, trap, trap, ...] }. Traps are mixed
  // with the meanings of the other phrases on the same side of the same group (e.g. other ages).
  const Q = window.QUIZ || [];
  if (!Q.length) return;
  // Groups with the same questions merge across lessons (e.g. lesson 2 adds answers to "Звідки ви?")
  const groups = new Map();
  Q.forEach(l => l.pairs.forEach(g => {
    const k = [...g.q].sort().join('|'), m = groups.get(k);
    if (m) m.a.push(...g.a); else groups.set(k, { q: g.q, a: [...g.a], overlap: g.overlap });
  }));
  const P = [...groups.values()];
  const M = Object.assign({}, ...Q.map(l => l.meanings));
  // Earlier lessons' phrases aren't on this page: their clip is audio/<first 12 hex of sha1(text)>.mp3,
  // the name generate_audio.py gives it. ponytail: needs crypto.subtle (https, localhost or file://).
  const sha1 = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t)))]
    .map(b => b.toString(16).padStart(2, '0')).join('');
  const own = new Set(Q[Q.length - 1].pairs.flatMap(g => [...g.q, ...g.a]));
  const seen = new Map();
  await Promise.all(P.flatMap((g, i) => [...g.q, ...g.a].map(async t => {
    if (seen.has(t) && seen.get(t) !== i) console.warn('Quiz phrase in two groups:', t);
    seen.set(t, i);
    if (!M[t]) console.warn('No translation for quiz phrase:', t);
    if (audio[t]) return;
    if (own.has(t)) console.warn('No audio for quiz phrase:', t);
    audio[t] = `audio/${(await sha1(t)).slice(0, 12)}.mp3`;
  })));

  $('practice').innerHTML = `
    <div class="pq-opts">
      <label class="pq-opt"><input type="checkbox" id="pq-a"> 💬 Знайди відповідь</label>
      <label class="pq-opt"><input type="checkbox" id="pq-q"> ❓ Знайди питання</label>
      <label class="pq-opt"><input type="checkbox" id="pq-t"> 🇬🇧 Знайди переклад</label>
      <label class="pq-opt"><input type="checkbox" id="pq-norep"> 🚫🔁 Без повторів</label>
    </div>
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
      Знайди відповідь / питання / переклад = find the answer / question / translation ·
      Без повторів = no repeats · Усі фрази пройдено = all phrases done · Почати знову = start again ·
      Що це означає? = what does it mean? · Правильно = correct · Ні = no · Далі = next · Рахунок = score ·
      Серія = streak · Рекорд = record</small></p>`;

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const KEY = 'best:' + location.pathname;
  const st = { ok: 0, n: 0, streak: 0, best: +localStorage.getItem(KEY) || 0 };
  let cur = null, lastPrompt = null;

  // Round types, all on by default, remembered per device; at least one stays on. Changes apply from the next round.
  const OPTS = ['pq-a', 'pq-q', 'pq-t'];
  OPTS.forEach(id => {
    $(id).checked = localStorage.getItem(id) !== '0';
    $(id).onchange = e => {
      if (!OPTS.some(o => $(o).checked)) e.target.checked = true;
      localStorage.setItem(id, e.target.checked ? '1' : '0');
    };
  });
  // No repeats: off by default; each prompt is asked once until everything has been asked (or it's unticked)
  const asked = new Set();
  $('pq-norep').checked = localStorage.getItem('pq-norep') === '1';
  $('pq-norep').onchange = e => { asked.clear(); localStorage.setItem('pq-norep', e.target.checked ? '1' : '0'); };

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

  // Hear a question → find the answer (side 'q'), hear an answer → find the question (side 'a'); "find the
  // translation" follows each of those, or is the whole round when both are off.
  function round() {
    const sides = [...($('pq-a').checked ? ['q'] : []), ...($('pq-q').checked ? ['a'] : [])];
    const onlyTr = !sides.length;
    const key = c => (onlyTr ? 't' : c.side) + ':' + c.prompt; // the same phrase as a question vs as an answer is a different exercise
    let pool = P.flatMap((grp, g) => (onlyTr ? ['q', 'a'] : sides).flatMap(side => grp[side].map(prompt => ({ g, side, prompt }))))
      .filter(c => !onlyTr || M[c.prompt]);
    if ($('pq-norep').checked) {
      pool = pool.filter(c => !asked.has(key(c)));
      if (!pool.length) return finished();
    }
    if (pool.some(c => c.prompt !== lastPrompt)) pool = pool.filter(c => c.prompt !== lastPrompt);
    const g = pick([...new Set(pool.map(c => c.g))]); // group first, so big groups (e.g. ages) don't crowd out the rest
    const { side, prompt } = pick(pool.filter(c => c.g === g));
    asked.add(key({ side, prompt }));
    lastPrompt = prompt;
    if (onlyTr) return translate(prompt, P[g][side], false);
    const other = side === 'q' ? 'a' : 'q';
    const correct = pick(P[g][other]);
    // Groups sharing an `overlap` key can answer each other ("Що ви любите?" → "Риба."): never wrong options
    const wrong = shuffle(P.map((_, i) => i).filter(i => i !== g && !(P[g].overlap && P[i].overlap === P[g].overlap))).slice(0, 3).map(i => pick(P[i][other]));
    ask({
      task: side === 'q' ? 'Знайди відповідь' : 'Знайди питання',
      phrase: prompt, showText: false, options: [correct, ...wrong], correct, reply: correct,
      then: () => $('pq-t').checked && M[correct] ? translate(correct, P[g][other], true) : round(),
    });
  }

  function finished() {
    cur = { done: true, then: round };
    $('pq-task').textContent = 'Усі фрази пройдено! 🎉';
    $('pq-text').hidden = $('pq-show').hidden = $('pq-next').hidden = true;
    const b = document.createElement('button');
    b.textContent = '🔄 Почати знову';
    b.onclick = () => { asked.clear(); round(); };
    $('pq-choices').replaceChildren(b);
  }

  // showText: the phrase was just heard as an answer, so show it; on its own, it's listening first (👁 reveals it)
  function translate(phrase, siblings, showText) {
    const [en, ...traps] = M[phrase];
    const sib = siblings.filter(t => t !== phrase && M[t]).map(t => M[t][0]);
    const wrong = shuffle([...new Set([...traps, ...sib])].filter(t => t !== en)).slice(0, 3);
    ask({ task: 'Що це означає?', phrase, showText, options: [en, ...wrong], correct: en, then: round });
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
