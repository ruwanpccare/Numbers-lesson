// ඉගෙනුම් ක්‍රියාකාරකම: බලන්න → සාදන්න → එක්ව කරමු → තනිවම
const { words, parts } = SinhalaNumbers;
const LIMIT = 30 * 60;
const NEED = 4; // තනිවම ප්‍රශ්න 5න් සමත් වීමට

const COLS = [
  { v: 100000, name: 'ලක්ෂ', g: 0 },
  { v: 10000, name: 'දස දහස්', g: 1 },
  { v: 1000, name: 'දහස්', g: 1 },
  { v: 100, name: 'සිය', g: 2 },
  { v: 10, name: 'දස', g: 3 },
  { v: 1, name: 'එක', g: 3 },
];

const LESSONS = [
  { icon: '🧱', name: 'සිය ගණන්', color: '#1fa65a', min: 100, max: 999, example: 352,
    tip: 'සෑම ඉලක්කමකටම තමන්ගේ ගෙයක් ඇත. 352 යනු සිය 3, දස 5, එක 2. මුලින් <b>සිය</b> ගණන කියා, පසුව ඉතිරි ඉලක්කම් දෙක එකට කියන්න.' },
  { icon: '🛶', name: 'දහස් ගණන්', color: '#2f6fed', min: 1000, max: 9999, example: 4276,
    tip: 'කොමාවට වම් පසින් ඇත්තේ <b>දහස්</b> ගණනයි. පළමුව දහස් කොටස කියන්න, පසුව සිය කොටස, අවසානයේ ඉතිරිය.' },
  { icon: '🐘', name: 'දස දහස් ගණන්', color: '#d9730d', min: 10000, max: 99999, example: 25318,
    tip: 'කොමාවට වම් පසින් ඉලක්කම් <b>දෙකක්</b> ඇත්නම් ඒවා එකට කියවන්න: 25,318 හි 25 යනු "විසිපන්දහස්".' },
  { icon: '⛰️', name: 'ලක්ෂ ගණන්', color: '#7c4dff', min: 100000, max: 999999, example: 346215,
    tip: 'දහස් 100ක් එකතු වූ විට <b>ලක්ෂ 1</b>කි. හයවන ගෙය ලක්ෂ ගෙයයි. පළමුව ලක්ෂ, පසුව දහස්, සිය, ඉතිරිය.' },
  { icon: '🕳️', name: 'බිංදුවේ රහස', color: '#d6336c', min: 10000, max: 999999, zeros: true, example: 400507,
    tip: 'බිංදුව <b>හිස් ගෙයක් රැක ගනී</b>. කියවන විට එය නොකියයි, නමුත් ලියන විට අනිවාර්යයෙන් ලිවිය යුතුයි. 400,507 → "හාරලක්ෂ පන්සිය හත".' },
];

const $ = (s) => document.querySelector(s);
const app = $('#app');
const fmt = (n) => n.toLocaleString('en-US');
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let S = null, ticker = null;

function number(L) {
  for (;;) {
    let n = rand(L.min, L.max);
    if (L.zeros) {
      const d = String(n).split('');
      shuffle([...d.keys()].slice(1)).slice(0, rand(2, 3)).forEach((i) => (d[i] = '0'));
      n = Number(d.join(''));
    }
    if (!S.used.has(n)) { S.used.add(n); return n; }
  }
}

function others(n) {
  const s = String(n), out = new Set();
  while (out.size < 3) {
    const d = s.split(''), i = rand(0, d.length - 1), j = rand(0, d.length - 1);
    if (Math.random() < 0.6) [d[i], d[j]] = [d[j], d[i]]; else d[i] = String(rand(0, 9));
    const m = Number(d.join(''));
    if (m !== n && String(m).length === s.length) out.add(m);
  }
  return [...out];
}

// වචන කොටස් එම ස්ථානයේ වර්ණයෙන්
function coloured(n) {
  const groups = [n >= 100000, Math.floor((n % 100000) / 1000), Math.floor((n % 1000) / 100), n % 100]
    .map((x, g) => (x ? g : null)).filter((g) => g !== null);
  return parts(n).map((p, i) => `<span class="g${groups[i]}">${p}</span>`).join(' ');
}

function board(n, len, editable) {
  const cols = COLS.slice(6 - len);
  return `<div class="board" style="grid-template-columns:repeat(${len},1fr)">${cols.map((c) => `
    <div class="col g${c.g}"><small>${c.name}</small>
      ${editable ? `<button data-add="${c.v}" aria-label="${c.name} වැඩි කරන්න">▲</button>` : ''}
      <b>${Math.floor(n / c.v) % 10}</b>
      ${editable ? `<button data-add="-${c.v}" aria-label="${c.name} අඩු කරන්න">▼</button>` : ''}
    </div>`).join('')}</div>`;
}

const elapsed = () => Math.round((Date.now() - S.start) / 1000);
function tick() {
  const left = LIMIT - elapsed(), a = Math.abs(left);
  const t = `${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
  $('#hudTime').textContent = left >= 0 ? `⏱ ${t}` : `⏱ +${t}`;
  $('#hudTime').classList.toggle('over', left < 0);
}

function screen(html) { app.innerHTML = `<section class="card">${html}</section>`; window.scrollTo(0, 0); }

function uuid() {
  return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
}

function home() {
  $('#hud').hidden = true;
  document.documentElement.style.setProperty('--level', '#7c4dff');
  screen(`<h1>🌱 සංඛ්‍යා පාසල</h1><p>බලමු → සාදමු → එක්ව කරමු → තනිවම කරමු</p>
    <p><input type="text" id="name" maxlength="40" placeholder="ඔබේ නම" autocomplete="off"></p>
    <p>ඉගෙන ගන්නා පාඩම් තෝරන්න:</p>
    <div class="pick">${LESSONS.map((L, i) => `<label><input type="checkbox" value="${i}" checked> ${L.icon} ${L.name}</label>`).join('')}</div>
    <button id="go">🚀 පටන් ගනිමු</button>`);
  $('#go').onclick = () => {
    const name = $('#name').value.trim();
    const chosen = [...app.querySelectorAll('.pick input:checked')].map((c) => Number(c.value));
    if (!name) return $('#name').focus();
    if (!chosen.length) return;
    S = { id: uuid(), name, chosen, k: 0, answers: [], status: {}, stars: 0, used: new Set(), start: Date.now() };
    $('#hud').hidden = false;
    clearInterval(ticker); ticker = setInterval(tick, 1000); tick();
    watch();
  };
}

const lesson = () => LESSONS[S.chosen[S.k]];

function header(stage) {
  const L = lesson();
  document.documentElement.style.setProperty('--level', L.color);
  $('#hudLevel').textContent = `${L.icon} පාඩම ${S.k + 1}/${S.chosen.length}`;
  $('#hudStars').textContent = `⭐ ${S.stars}`;
  return `<h2>${L.icon} ${L.name} — ${stage}</h2>`;
}

// 1. බලමු
function watch() {
  const L = lesson(), n = L.example;
  screen(`${header('1. බලමු')}<div class="big">${fmt(n)}</div>${board(n, String(n).length)}
    <p>${L.tip}</p><div class="words">${coloured(n)}</div>
    <p>🔊 වර්ණ කොටස් එකින් එක පෙන්වමින් හඬ නගා කියවන්න.</p><button id="next">දැන් මම සාදන්නම් ➜</button>`);
  $('#next').onclick = () => build(1);
}

// 2. සාදමු: ස්ථානීය අගය පුවරුව
function build(round) {
  const L = lesson(), target = number(L), len = String(target).length;
  let n = 0;
  screen(`${header(`2. සාදමු (${round}/2)`)}<p>▲ ▼ ඔබා මෙම සංඛ්‍යාව සාදන්න:</p><div class="words">${words(target)}</div>
    <div id="board"></div><div class="big" id="num"></div><div id="say"></div><div id="fb"></div>`);
  const draw = () => {
    $('#board').innerHTML = board(n, len, true);
    $('#num').textContent = fmt(n);
    $('#say').innerHTML = `<small>ඔබ සෑදුවේ:</small><div class="words">${n ? coloured(n) : 'බිංදුව'}</div>`;
    app.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => {
      const add = Number(b.dataset.add), v = Math.abs(add), d = Math.floor(n / v) % 10;
      n += (((d + Math.sign(add) + 10) % 10) - d) * v;
      draw();
      if (n === target) {
        app.querySelectorAll('[data-add]').forEach((x) => (x.disabled = true));
        S.stars++; $('#hudStars').textContent = `⭐ ${S.stars}`;
        $('#fb').innerHTML = '<div class="fb">🎉 හරියටම හරි!</div><button id="next">ඊළඟ ➜</button>';
        $('#next').onclick = () => (round < 2 ? build(2) : guided(0));
        $('#next').scrollIntoView({ block: 'nearest' });
      }
    }));
  };
  draw();
}

// ප්‍රශ්නයක් පෙන්වා, පිළිතුර done(correct, given) වෙත දෙයි
function ask(skill, n, done) {
  const box = $('#q');
  if (skill === 'read') {
    const opts = shuffle([n, ...others(n)]);
    box.innerHTML = `<p>👀 නිවැරදිව කියවන වචන තෝරන්න</p><div class="big">${fmt(n)}</div>
      <div class="options">${opts.map((m) => `<button data-n="${m}">${words(m)}</button>`).join('')}</div>`;
    box.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => done(Number(b.dataset.n) === n, words(Number(b.dataset.n)), b)));
  } else if (skill === 'digits') {
    box.innerHTML = `<p>✏️ ඉලක්කමෙන් ලියන්න</p><div class="words">${words(n)}</div>
      <input type="text" id="ans" inputmode="numeric" maxlength="9" autocomplete="off" aria-label="පිළිතුර">
      <div class="row"><button class="good" id="ok">✔ යවන්න</button></div>`;
    const go = () => {
      const raw = $('#ans').value.replace(/[,\s]/g, '');
      if (/^\d+$/.test(raw)) done(Number(raw) === n && !raw.startsWith('0'), raw);
    };
    $('#ok').onclick = go;
    $('#ans').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  } else {
    const right = parts(n);
    const extra = [...new Set(others(n).flatMap(parts).filter((p) => !right.includes(p)))];
    const tiles = shuffle([...right, ...shuffle(extra).slice(0, 2)]);
    let picked = [];
    box.innerHTML = `<p>🧩 වචන කැට පිළිවෙළට ඔබන්න</p><div class="big">${fmt(n)}</div><div class="slot" id="slot"></div>
      <div class="tiles">${tiles.map((t, i) => `<button data-i="${i}">${t}</button>`).join('')}</div>
      <div class="row"><button id="clear" class="small">මකන්න</button><button class="good" id="ok">✔ යවන්න</button></div>`;
    const draw = () => {
      $('#slot').textContent = picked.map((i) => tiles[i]).join(' ');
      box.querySelectorAll('[data-i]').forEach((b) => (b.disabled = picked.includes(Number(b.dataset.i))));
    };
    box.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { picked.push(Number(b.dataset.i)); draw(); }));
    $('#clear').onclick = () => { picked = []; draw(); };
    $('#ok').onclick = () => { if (picked.length) { const g = picked.map((i) => tiles[i]).join(' '); done(g === words(n), g); } };
  }
}

const freeze = () => app.querySelectorAll('#q button, #q input').forEach((x) => (x.disabled = true));

function nextButton(message, go) {
  $('#fb').innerHTML = `<div class="fb">${message}</div><div class="row"><button id="next">ඊළඟ ➜</button></div>`;
  $('#next').onclick = go;
  $('#next').scrollIntoView({ block: 'nearest' });
}

// 3. එක්ව කරමු: ඉඟි සහිතව, අවස්ථා දෙකක්; ලකුණු නොගණන්
function guided(i) {
  const skills = ['read', 'digits', 'write'];
  const n = number(lesson());
  let tries = 0;
  screen(`${header(`3. එක්ව කරමු (${i + 1}/3)`)}<div id="q"></div><div id="fb"></div>`);
  const go = () => (i < 2 ? guided(i + 1) : check(1, 0, 0));
  ask(skills[i], n, (ok, given, button) => {
    tries++;
    const answer = `${board(n, String(n).length)}<div class="words">${coloured(n)}</div>${fmt(n)}`;
    if (ok) { freeze(); S.stars++; $('#hudStars').textContent = `⭐ ${S.stars}`; nextButton(`🎉 නියමයි!${answer}`, go); }
    else if (tries === 1) {
      if (button) button.disabled = true;
      const hint = skills[i] === 'digits'
        ? `හිස් ගෙවල්වලට 0 ලියන්න. ඉලක්කම් ${String(n).length}ක් තිබිය යුතුයි.`
        : `මේ ස්ථාන පුවරුව බලන්න:${board(n, String(n).length)}`;
      $('#fb').innerHTML = `<div class="fb">💡 නැවත උත්සාහ කරමු. ${hint}</div>`;
    } else { freeze(); nextButton(`🤝 එකට බලමු:${answer}`, go); }
  });
}

// 4. තනිවම: 5න් 4ක් නම් සමත්; නැත්නම් නැවත පැහැදිලි කර තවත් වටයක්
function check(round, i, score) {
  const skills = ['read', 'digits', 'write', 'read', 'digits'];
  const n = number(lesson());
  screen(`${header(`4. තනිවම (${i + 1}/5)`)}<div id="q"></div><div id="fb"></div>`);
  ask(skills[i], n, (ok, given) => {
    freeze();
    S.answers.push({ level: S.chosen[S.k] + 1, skill: skills[i], number: n, given, correct: ok });
    if (ok) { score++; S.stars++; $('#hudStars').textContent = `⭐ ${S.stars}`; }
    nextButton(ok ? '🎉 නිවැරදියි!' : `🙂 නිවැරදි පිළිතුර: ${fmt(n)}<br>${coloured(n)}`,
      () => (i < 4 ? check(round, i + 1, score) : result(round, score)));
  });
}

function result(round, score) {
  const k = S.chosen[S.k], pass = score >= NEED;
  if (pass) S.status[k] = round === 1 ? '🟢 ඉගෙන ගත්තා' : '🟡 නැවත පුහුණුවෙන් පසු ඉගෙන ගත්තා';
  else if (round === 2) S.status[k] = '🔴 ගුරු / මාපිය සහාය අවශ්‍යයි';
  const retry = !pass && round === 1;
  screen(`${header('ප්‍රතිඵලය')}<div class="big">${pass ? '🏅' : '💪'}</div><div class="words">${score} / 5</div>
    <p>${pass ? 'පාඩම ජයගත්තා!' : retry ? 'හොඳ උත්සාහයක්. තව වරක් බලා පුහුණු වෙමු.' : 'හොඳින් උත්සාහ කළා. මෙය පසුව වැඩිහිටියෙක් සමඟ කරමු.'}</p>
    <button id="next">${retry ? '🔁 නැවත බලමු' : 'ඉදිරියට ➜'}</button>`);
  $('#next').onclick = () => {
    if (retry) { // නැවත: පැහැදිලි කිරීම → සෑදීම → පරීක්ෂාව
      screen(`${header('නැවත බලමු')}<p>${lesson().tip}</p><div class="big">${fmt(lesson().example)}</div>
        ${board(lesson().example, String(lesson().example).length)}<div class="words">${coloured(lesson().example)}</div>
        <button id="again">තවත් වරක් කරමු ➜</button>`);
      $('#again').onclick = () => check(2, 0, 0);
    } else if (++S.k < S.chosen.length) watch();
    else finish();
  };
}

function finish() {
  clearInterval(ticker);
  const secs = elapsed(), A = S.answers, done = Object.values(S.status);
  const learned = done.filter((s) => !s.startsWith('🔴')).length;
  const payload = {
    sessionId: S.id, studentName: S.name,
    totalPlanned: Math.max(S.chosen.length * 5, A.length),
    durationSeconds: secs, timeLimitSeconds: LIMIT,
    competency: `ඉගෙනුම්: පාඩම් ${S.chosen.length}න් ${learned}ක් ඉගෙන ගත්තා`,
    answers: A,
  };
  $('#hud').hidden = true;
  screen(`<h1>🌟 ${esc(S.name)}, ඔබ ඉගෙන ගත් දේ</h1>
    <table>${S.chosen.map((k) => `<tr><td>${LESSONS[k].icon} ${LESSONS[k].name}</td><td>${S.status[k] || '⚪ සම්පූර්ණ නොවීය'}</td></tr>`).join('')}</table>
    <p>මුහුණ දුන් පරීක්ෂණ: <b>${A.length}</b> | සාර්ථක: <b>${A.filter((a) => a.correct).length}</b><br>
    කාලය: <b>විනාඩි ${Math.floor(secs / 60)}</b> | නියමිත කාලය ඉක්මවූවාද: <b>${secs > LIMIT ? 'ඔව්' : 'නැත'}</b></p>
    <p id="save"></p><div class="row"><button id="again">🔁 නැවත ඉගෙන ගනිමු</button></div>`);
  $('#again').onclick = home;
  save(payload);
}

// GitHub Pages (config.js ඇත) → Supabase; Railway → /api/results
async function send(p) {
  if (typeof CONFIG === 'undefined') {
    const r = await fetch('/api/results', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
    if (!r.ok) throw new Error(r.status);
    return;
  }
  const headers = { 'Content-Type': 'application/json', apikey: CONFIG.SUPABASE_KEY, Prefer: 'return=minimal' };
  if (CONFIG.SUPABASE_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${CONFIG.SUPABASE_KEY}`;
  const r = await fetch(`${CONFIG.SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/game_results`, {
    method: 'POST', headers,
    body: JSON.stringify({
      session_id: p.sessionId, student_name: p.studentName, tests_planned: p.totalPlanned,
      tests_faced: p.answers.length, tests_passed: p.answers.filter((a) => a.correct).length,
      duration_seconds: p.durationSeconds, time_limit_seconds: p.timeLimitSeconds,
      time_exceeded: p.durationSeconds > p.timeLimitSeconds, competency: p.competency, details: p.answers,
    }),
  });
  if (!r.ok && r.status !== 409) throw new Error(r.status);
}

async function save(p) {
  const el = $('#save');
  if (typeof CONFIG !== 'undefined' && !(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_KEY)) {
    el.textContent = 'ℹ️ Database සම්බන්ධ කර නැත. මෙම පිටුවේ ඡායාරූපයක් ගන්න.';
    return;
  }
  el.textContent = '💾 තැන්පත් කරමින්…';
  try { await send(p); el.textContent = '✅ ප්‍රතිඵල තැන්පත් විය.'; }
  catch {
    el.innerHTML = '⚠️ තැන්පත් කළ නොහැකි විය. <button class="small" id="retry">නැවත උත්සාහ කරන්න</button>';
    $('#retry').onclick = () => save(p);
  }
}

$('#quit').onclick = () => { if (confirm('ක්‍රියාකාරකම අවසන් කරන්නද?')) finish(); };
home();
