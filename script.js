// ============ Datos por día ============
const DAYS = {
  push: {
    name: 'Push',
    focus: 'Pecho · Hombro · Tríceps',
    duration: '55–70',
    sets: '11',
    rir: '0–2',
  },
  pull: {
    name: 'Pull',
    focus: 'Espalda · Bíceps · Deltoides posterior',
    duration: '60–75',
    sets: '13',
    rir: '0–2',
  },
  lower: {
    name: 'Lower',
    focus: 'Piernas mínimo viable · Core',
    duration: '40–50',
    sets: '8',
    rir: '1–2',
  },
  upper: {
    name: 'GYM',
    focus: 'Polea · Unilateral · Detalle · Abs',
    duration: '60–75',
    sets: '16',
    rir: '0–1',
  },
  sport: {
    name: 'Deporte',
    focus: 'Tenis, pádel o fútbol · Día sin gym',
    duration: '–',
    sets: '–',
    rir: '–',
  },
  rest: {
    name: 'Descanso',
    focus: 'Movilidad, caminata, recuperación activa',
    duration: '–',
    sets: '–',
    rir: '–',
  },
};

// Mapeo día de semana → día de rutina
// 0=Domingo, 1=Lunes ... 6=Sábado
const WEEK_PLAN = {
  0: 'rest',    // Dom
  1: 'push',    // Lun
  2: 'pull',    // Mar
  3: 'sport',   // Mié
  4: 'lower',   // Jue
  5: 'upper',  // Vie
  6: 'sport',   // Sáb
};

const DATE_NAMES = [
  'Domingo', 'Lunes', 'Martes', 'Miércoles',
  'Jueves', 'Viernes', 'Sábado',
];

// ============ Set up "HOY" en el hero ============
function setupToday() {
  const now = new Date();
  const dow = now.getDay();
  const dayNum = now.getDate();
  const dayKey = WEEK_PLAN[dow];
  const day = DAYS[dayKey];

  document.getElementById('todayDate').textContent =
    `Hoy · ${DATE_NAMES[dow]} ${dayNum}`;
  document.getElementById('todayName').textContent = day.name;
  document.getElementById('todayFocus').textContent = day.focus;
  document.getElementById('todayDuration').textContent = day.duration;
  document.getElementById('todaySets').textContent = day.sets;
  document.getElementById('todayRir').textContent = day.rir;

  // CTA targets correct tab if applicable
  const cta = document.getElementById('todayCta');
  if (['push', 'pull', 'lower', 'upper'].includes(dayKey)) {
    cta.dataset.jump = dayKey;
    cta.textContent = `Empezar ${day.name} →`;
    // Mark current quick-day card
    const tile = document.querySelector(`.qd[data-jump="${dayKey}"]`);
    if (tile) tile.classList.add('today');
  } else {
    cta.textContent = 'Ver tu rutina semanal →';
    cta.dataset.jump = 'push';
  }
}

// ============ Tabs de rutina ============
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.day-panel');

function activateDay(day) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.day === day));
  panels.forEach(p => p.classList.toggle('active', p.id === `day-${day}`));
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => activateDay(tab.dataset.day));
});

// ============ Quick day jumps (hero) + CTA ============
document.querySelectorAll('[data-jump]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const day = btn.dataset.jump;
    if (!day || !['push','pull','lower','upper'].includes(day)) return;
    e.preventDefault?.();
    activateDay(day);
    document.getElementById('rutina').scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  });
});

// ============ Smooth scroll para anchors ============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const navHeight = document.querySelector('.nav').offsetHeight;
      const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ============ Atajos de teclado 1-4 ============
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const map = { '1': 'push', '2': 'pull', '3': 'lower', '4': 'upper' };
  if (map[e.key]) {
    activateDay(map[e.key]);
    document.getElementById('rutina').scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }
});

// ============ Fallback de imagen si no carga ============
document.querySelectorAll('.ex-img img').forEach(img => {
  img.addEventListener('error', () => {
    img.style.background = 'linear-gradient(135deg, #0a1929, #1a3c5f)';
    img.alt = '(imagen no disponible — ver descripción)';
  });
});

// ============ Weight progress tracker ============
const PROGRESS_KEY = 'gym-rutine-progress';

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); }
  catch { return {}; }
}
function saveProgress(data) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
}
function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => (
    { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[s]
  ));
}
function renderHistory(panel, exId) {
  const data = loadProgress();
  const entries = (data[exId] || []).slice().reverse();
  const ul = panel.querySelector('.ex-tracker-list');
  const trend = panel.querySelector('.ex-tracker-trend');

  if (entries.length === 0) {
    ul.innerHTML = '<li class="ex-tracker-empty">Sin registros todavía. Agregá tu primer peso.</li>';
    if (trend) trend.textContent = '';
    return;
  }

  ul.innerHTML = entries.slice(0, 6).map((e, idx) => `
    <li>
      <span class="ex-tracker-date">${fmtDate(e.date)}</span>
      <span class="ex-tracker-weight"><strong>${e.weight}</strong>kg × <strong>${e.reps}</strong></span>
      ${e.note ? `<span class="ex-tracker-note">${escapeHtml(e.note)}</span>` : ''}
      <button type="button" class="ex-tracker-del" data-idx="${entries.length - 1 - idx}" title="Eliminar">✕</button>
    </li>
  `).join('');

  // Trend: compare top entry vs previous
  if (entries.length >= 2 && trend) {
    const last = entries[0];
    const prev = entries[1];
    const diff = (last.weight - prev.weight).toFixed(1);
    if (diff > 0) trend.innerHTML = `▲ <strong>+${diff}kg</strong> vs anterior`;
    else if (diff < 0) trend.innerHTML = `▼ ${diff}kg vs anterior`;
    else trend.innerHTML = `= mismo peso vs anterior`;
    trend.dataset.dir = diff > 0 ? 'up' : (diff < 0 ? 'down' : 'flat');
  } else if (trend) {
    trend.textContent = '';
  }
}

function setupTracker() {
  document.querySelectorAll('.exercise').forEach(ex => {
    const nameEl = ex.querySelector('.ex-name');
    if (!nameEl) return;
    const cleanName = nameEl.textContent.replace(/\s+/g, ' ').trim();
    const exId = slugify(cleanName);
    ex.dataset.exId = exId;

    const body = ex.querySelector('.ex-body');
    if (!body) return;

    const tracker = document.createElement('div');
    tracker.className = 'ex-tracker';
    tracker.innerHTML = `
      <button type="button" class="ex-tracker-toggle">📈 Registrar avance de peso</button>
      <div class="ex-tracker-panel" hidden>
        <form class="ex-tracker-form" autocomplete="off">
          <label>
            <span>Peso (kg)</span>
            <input type="number" name="weight" step="0.5" min="0" max="500" placeholder="22.5" required />
          </label>
          <label>
            <span>Reps</span>
            <input type="number" name="reps" min="1" max="50" placeholder="8" required />
          </label>
          <label class="ex-tracker-note-field">
            <span>Nota</span>
            <input type="text" name="note" maxlength="60" placeholder="opcional · ej: RIR 1, sentí bien" />
          </label>
          <button type="submit" class="ex-tracker-save">Guardar registro</button>
        </form>
        <div class="ex-tracker-history">
          <div class="ex-tracker-history-head">
            <h6>Histórico</h6>
            <span class="ex-tracker-trend"></span>
          </div>
          <ul class="ex-tracker-list"></ul>
        </div>
      </div>
    `;
    body.appendChild(tracker);

    const toggleBtn = tracker.querySelector('.ex-tracker-toggle');
    const panel = tracker.querySelector('.ex-tracker-panel');
    const form = tracker.querySelector('.ex-tracker-form');
    const list = tracker.querySelector('.ex-tracker-list');

    toggleBtn.addEventListener('click', () => {
      const showing = !panel.hidden;
      panel.hidden = showing;
      toggleBtn.classList.toggle('open', !showing);
      if (!showing) renderHistory(panel, exId);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const weight = parseFloat(fd.get('weight'));
      const reps = parseInt(fd.get('reps'), 10);
      const note = (fd.get('note') || '').toString().trim();
      if (isNaN(weight) || isNaN(reps)) return;
      const data = loadProgress();
      if (!data[exId]) data[exId] = [];
      data[exId].push({ date: new Date().toISOString(), weight, reps, note });
      saveProgress(data);
      form.reset();
      renderHistory(panel, exId);
      toggleBtn.classList.add('saved');
      setTimeout(() => toggleBtn.classList.remove('saved'), 900);
    });

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.ex-tracker-del');
      if (!btn) return;
      const idx = parseInt(btn.dataset.idx, 10);
      const data = loadProgress();
      if (!data[exId] || isNaN(idx)) return;
      data[exId].splice(idx, 1);
      if (data[exId].length === 0) delete data[exId];
      saveProgress(data);
      renderHistory(panel, exId);
    });
  });
}

// ============ Meals tracker ============
const MEALS_KEY = 'gym-rutine-meals';
const PROTEIN_GOAL = 160; // g/día base — usuario puede ajustar
const KCAL_GOAL = 2800;

function loadMeals() {
  try { return JSON.parse(localStorage.getItem(MEALS_KEY) || '{}'); }
  catch { return {}; }
}
function saveMeals(data) {
  localStorage.setItem(MEALS_KEY, JSON.stringify(data));
}
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function renderMeals() {
  const all = loadMeals();
  const today = todayKey();
  const todayMeals = all[today] || [];

  const list = document.getElementById('mealsList');
  const empty = document.getElementById('mealsEmpty');
  const totalKcal = document.getElementById('mealsTotalKcal');
  const totalProt = document.getElementById('mealsTotalProtein');
  const kcalBar = document.getElementById('mealsKcalBar');
  const protBar = document.getElementById('mealsProteinBar');
  const dateLabel = document.getElementById('mealsDateLabel');

  if (!list) return;

  if (dateLabel) {
    const d = new Date();
    dateLabel.textContent = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  const kcalSum = todayMeals.reduce((s, m) => s + (m.kcal || 0), 0);
  const protSum = todayMeals.reduce((s, m) => s + (m.protein || 0), 0);

  totalKcal.textContent = kcalSum;
  totalProt.textContent = protSum;
  kcalBar.style.width = Math.min(100, (kcalSum / KCAL_GOAL) * 100) + '%';
  protBar.style.width = Math.min(100, (protSum / PROTEIN_GOAL) * 100) + '%';

  if (todayMeals.length === 0) {
    list.innerHTML = '';
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  list.innerHTML = todayMeals.map((m, idx) => `
    <li class="meal-item">
      <div class="meal-main">
        <span class="meal-name">${escapeHtml(m.name)}</span>
        ${m.time ? `<span class="meal-time">${escapeHtml(m.time)}</span>` : ''}
      </div>
      <div class="meal-macros">
        <span><strong>${m.kcal}</strong> kcal</span>
        <span><strong>${m.protein}</strong>g prot</span>
      </div>
      <button type="button" class="meal-del" data-idx="${idx}" title="Eliminar">✕</button>
    </li>
  `).join('');
}

function setupMeals() {
  const form = document.getElementById('mealsForm');
  if (!form) return;
  const list = document.getElementById('mealsList');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = (fd.get('name') || '').toString().trim();
    const kcal = parseInt(fd.get('kcal'), 10) || 0;
    const protein = parseInt(fd.get('protein'), 10) || 0;
    const time = (fd.get('time') || '').toString().trim();
    if (!name) return;
    const data = loadMeals();
    const k = todayKey();
    if (!data[k]) data[k] = [];
    data[k].push({ name, kcal, protein, time, at: new Date().toISOString() });
    saveMeals(data);
    form.reset();
    renderMeals();
    form.querySelector('input[name="name"]')?.focus();
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.meal-del');
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx, 10);
    const data = loadMeals();
    const k = todayKey();
    if (!data[k] || isNaN(idx)) return;
    data[k].splice(idx, 1);
    if (data[k].length === 0) delete data[k];
    saveMeals(data);
    renderMeals();
  });

  // Quick add chips
  document.querySelectorAll('.meal-quick').forEach(chip => {
    chip.addEventListener('click', () => {
      form.querySelector('input[name="name"]').value = chip.dataset.name || '';
      form.querySelector('input[name="kcal"]').value = chip.dataset.kcal || '';
      form.querySelector('input[name="protein"]').value = chip.dataset.protein || '';
      form.querySelector('input[name="name"]')?.focus();
    });
  });

  renderMeals();
}

// ============ Init ============
setupToday();
setupTracker();
setupMeals();
