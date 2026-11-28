'use strict';

const key = 'hernan-errante-v1';
const attributes = ['Fuerza', 'Destreza', 'Constitución', 'Inteligencia', 'Sabiduría', 'Carisma'];
const skills = [['Atletismo', 0], ['Acrobacias', 1], ['Juego de manos', 1], ['Sigilo', 1],
  ['Arcana', 3], ['Historia', 3], ['Investigación', 3], ['Naturaleza', 3], ['Religión', 3],
  ['Medicina', 4], ['Percepción', 4], ['Perspicacia', 4], ['Supervivencia', 4],
  ['Trato con animales', 4], ['Engaño', 5], ['Interpretación', 5], ['Intimidación', 5], ['Persuasión', 5]];
const initial = {
  version: 1, hp: 16, max: 16, level: 2, ac: 14, initiative: 3, prof: 2,
  scores: [8, 17, 13, 12, 15, 10], ranks: skills.map(() => 0), hd: 2, luck: 2,
  sneak: 1, bonus: false, furtiveUsed: false,
  weapons: [{ name: 'Ballesta (tipo pendiente)', attack: 3, damage: '', eligible: true }],
  pack: '', notes: 'Sesión 1\nHernán recogió una ballesta de una armadura.\n\nPista pendiente\nRecoger la herencia en la calle Mayor.',
  profNotes: 'Competencias exactas pendientes de confirmar.', history: []
};
const page = document.querySelector('#page');
const status = document.querySelector('#status');
const healthForm = document.querySelector('#health');
const hp = document.querySelector('#hp');
const hpBar = document.querySelector('#hp-bar');
const defenses = document.querySelector('#defenses');
const tabs = [...document.querySelectorAll('[data-tab]')];
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const signed = value => value < 0 ? String(value) : '+' + value;
const die = sides => 1 + Math.floor(Math.random() * sides);
const mod = score => Math.floor((score - 10) / 2);
const number = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const dicePattern = /^([1-9]|[1-4]\d|50)d([1-9]|[1-9]\d|100)([+-]\d{1,3})?$/i;
const isText = value => typeof value === 'string';

function valid(data) {
  return data && data.version === 1 && number(data.level, 1, 20) &&
    number(data.max, 1, 999) && number(data.hp, 0, data.max) && number(data.ac, 0, 99) &&
    number(data.initiative, -30, 30) && number(data.prof, 0, 9) &&
    number(data.hd, 0, data.level) && number(data.luck, 0, data.prof) && number(data.sneak, 0, 10) &&
    Array.isArray(data.scores) && data.scores.length === 6 && data.scores.every(score => number(score, 1, 30)) &&
    Array.isArray(data.ranks) && data.ranks.length === skills.length && data.ranks.every(rank => number(rank, 0, 2)) &&
    typeof data.bonus === 'boolean' && typeof data.furtiveUsed === 'boolean' &&
    Array.isArray(data.weapons) && data.weapons.every(weapon => weapon && isText(weapon.name) &&
      number(weapon.attack, -30, 30) && isText(weapon.damage) &&
      (!weapon.damage || dicePattern.test(weapon.damage)) && typeof weapon.eligible === 'boolean') &&
    [data.pack, data.notes, data.profNotes].every(isText) &&
    Array.isArray(data.history) && data.history.every(entry => entry && isText(entry.date) && isText(entry.message));
}

let state = structuredClone(initial);
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (valid(saved)) state = saved;
  else if (saved !== null) status.textContent = 'La ficha guardada no tiene un formato válido.';
} catch {
  status.textContent = 'No se pudo leer el guardado local.';
}
let tab = 'combat';
let mode = 'normal';
let latestRoll = null;

function save(message) {
  if (message) {
    state.history.unshift({ date: new Date().toISOString(), message });
    state.history.length = Math.min(state.history.length, 300);
  }
  try {
    localStorage.setItem(key, JSON.stringify(state));
    if (message) status.textContent = message;
  } catch {
    status.textContent = 'No se pudo guardar. Exporta una copia desde el Diario.';
  }
}

const action = (name, label, extra = '') => `<button type="button" data-action="${name}" ${extra}>${label}</button>`;
const field = (name, label, value, min, max) => `<label>${label}<input name="${name}" type="number" required min="${min}" max="${max}" value="${value}"></label>`;
const option = (value, label, selected) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${label}</option>`;
const disabled = condition => condition ? 'disabled' : '';

function rollModeControl() {
  return `<label>Modo de d20<select id="mode">${option('normal', 'Normal', mode)}${option('adv', 'Ventaja', mode)}${option('dis', 'Desventaja', mode)}</select></label>`;
}

function renderVitals() {
  hp.textContent = `${state.hp} / ${state.max} PG`;
  hpBar.max = state.max;
  hpBar.value = state.hp;
  defenses.textContent = `CA ${state.ac} · Iniciativa ${signed(state.initiative)}`;
}

function combat() {
  return `<section><h2>Tiradas de combate</h2>
      ${rollModeControl()}
      ${action('initiative', 'Iniciativa')}
      ${state.weapons.map((weapon, index) => `<h3>${escape(weapon.name)}</h3><div class="row">
        ${action('attack', 'Ataque ' + signed(weapon.attack), `data-index="${index}"`)}
        ${action('damage', 'Daño ' + escape(weapon.damage), `data-index="${index}" ${disabled(!weapon.damage)}`)}
        ${action('critical', 'Crítico', `data-index="${index}" ${disabled(!weapon.damage)}`)}
        </div>${weapon.eligible && weapon.damage && state.sneak ? `<label><input type="checkbox" data-sneak="${index}" ${disabled(state.furtiveUsed)}> Añadir furtivo (${state.sneak}d6) si cumple las condiciones</label>` : ''}`).join('')}
      <p>Aplica el furtivo tras impactar, una vez por turno, con arma sutil o a distancia. Requiere ventaja, o un aliado elegible a 1,5 m del objetivo y que no tengas desventaja.</p>
    </section>
    <section><h2>Acción Astuta</h2><p>${state.bonus ? 'Acción adicional usada' : 'Acción adicional disponible'}</p>
      <div class="row">${['Correr', 'Retirarse', 'Esconderse'].map((label, index) => action('bonus', label, `data-index="${index}" ${disabled(state.bonus || state.level < 2)}`)).join('')}
      ${action('turn', 'Nuevo turno')}</div></section>
    <section><h2>Lucky · ${state.luck} / ${state.prof}</h2>
      <div class="row">${action('luck-own', 'Dar ventaja al último d20', disabled(!state.luck || !latestRoll || latestRoll.mode === 'adv'))}
      ${action('luck-other', 'Desventaja al atacante', disabled(!state.luck))}</div></section>
    <section><h2>Descansos</h2><p>Dados de golpe disponibles · ${state.hd}d8</p>
      <div class="row">${action('short', 'Descanso corto · gastar 1d8', disabled(!state.hd || !state.hp || state.hp === state.max))}
      ${action('long', 'Descanso largo', disabled(!state.hp))}</div>
      <p>Corto de 1 hora. Largo de 8 horas y al menos 16 horas desde el final del anterior, según el tiempo en partida.</p></section>
    ${history()}`;
}

function history() {
  return `<details id="history"><summary>Historial (${state.history.length})</summary><ol>${state.history.map((entry, index) =>
    `<li><div class="history-entry"><span>${escape(new Date(entry.date).toLocaleString('es-ES'))} · ${escape(entry.message)}</span>
      ${action('remove-history', 'Borrar', `data-index="${index}" aria-label="Borrar entrada: ${escape(entry.message)}"`)}</div></li>`).join('')}</ol></details>`;
}

function abilityCards() {
  return state.scores.map((score, index) => {
    const label = attributes[index];
    return `<div class="ability-card"><h3>${label}</h3><strong>${score}</strong>
      ${action('ability', signed(mod(score)), `data-index="${index}" aria-label="Tirar ${label} ${signed(mod(score))}"`)}
    </div>`;
  }).join('');
}

function sheet() {
  return `<section><h2>Personaje · nivel ${state.level}</h2>
    ${rollModeControl()}<div class="grid abilities">${abilityCards()}</div>
    </section><section><h2>Habilidades</h2>
    <div class="grid">${skills.map(([label, ability], index) => {
      const bonus = signed(mod(state.scores[ability]) + state.ranks[index] * state.prof);
      return action('skill', `${label} <strong>${bonus}</strong>`, `class="skill-roll" data-index="${index}"`);
    }).join('')}</div></section>
    <details><summary>Editar ficha y competencias</summary><form data-form="sheet"><div class="grid">
    ${field('level', 'Nivel de pícaro', state.level, 1, 20)}${field('max', 'PG máximos', state.max, 1, 999)}
    ${field('ac', 'Clase de armadura', state.ac, 0, 99)}${field('initiative', 'Iniciativa', state.initiative, -30, 30)}
    ${field('prof', 'Competencia', state.prof, 0, 9)}${field('sneak', 'Furtivo (d6)', state.sneak, 0, 10)}
    ${state.scores.map((score, index) => field('score' + index, attributes[index] + ' (' + signed(mod(score)) + ')', score, 1, 30)).join('')}
    </div><p>Tough (Duro) aporta ${state.level * 2} PG al máximo. Inclúyelos en el total al editarlo.</p>
    <h3>Habilidades</h3><p>Configura las competencias que confirmes en mesa. Los valores iniciales usan solo el atributo.</p>
    <div class="grid">${skills.map(([label, ability], index) => `<div><label>${label}<select name="rank${index}">
      ${option(0, 'Por confirmar / base', state.ranks[index])}${option(1, 'Competencia', state.ranks[index])}
      ${option(2, 'Pericia', state.ranks[index])}</select></label></div>`).join('')}</div>
    <label>Otras competencias y rasgos<textarea name="profNotes">${escape(state.profNotes)}</textarea></label>
    <button class="primary">Guardar ficha</button></form></details>`;
}

function weaponForm(weapon, index) {
  return `<form data-form="weapon" data-index="${index}"><label>Nombre<input name="name" required maxlength="80" value="${escape(weapon.name)}"></label>
    <div class="row">${field('attack', 'Bonificador de ataque total', weapon.attack, -30, 30)}
    <label>Dados de daño<input name="damage" placeholder="1d8+3" pattern="([1-9]|[1-4][0-9]|50)d([1-9]|[1-9][0-9]|100)([+\\-][0-9]{1,3})?" value="${escape(weapon.damage)}"></label></div>
    <label><input name="eligible" type="checkbox" ${weapon.eligible ? 'checked' : ''}> Sutil o a distancia</label>
    <button class="primary">${index < 0 ? 'Añadir arma' : 'Guardar arma'}</button>
    ${index < 0 ? '' : action('remove', 'Eliminar', `data-index="${index}"`)}</form>`;
}

const views = {
  combat, sheet,
  weapons: () => `<section><h2>Armas</h2><p>La ballesta usa Destreza como valor provisional. Confirma tipo, dados y competencia antes de completar su bonificador.</p></section>
    ${state.weapons.map((weapon, index) => `<details><summary>${escape(weapon.name)}</summary>${weaponForm(weapon, index)}</details>`).join('')}
    <details><summary>Añadir arma</summary>${weaponForm({ name: '', attack: 0, damage: '', eligible: false }, -1)}</details>`,
  pack: () => `<section><h2>Inventario</h2><label>Objetos, cantidades, monedas y equipamiento<textarea data-note="pack" placeholder="Añade tus objetos y monedas">${escape(state.pack)}</textarea></label></section>`,
  journal: () => `<section><h2>Diario de aventuras</h2><label>Sesiones y pistas<textarea data-note="notes">${escape(state.notes)}</textarea></label></section>
    <section><h2>Copias de seguridad</h2><p>La ficha se guarda en este navegador. Exporta un archivo para llevarla a otro dispositivo.</p>
    ${action('export', 'Exportar ficha')}<label>Importar ficha JSON<input type="file" id="import" accept=".json,application/json"></label></section>${history()}`
};

function render() {
  renderVitals();
  const focused = document.activeElement;
  const actionName = focused?.dataset.action;
  const index = focused?.dataset.index;
  const showHistory = page.querySelector('#history[open]');
  page.innerHTML = views[tab]();
  if (showHistory) page.querySelector('#history')?.setAttribute('open', '');
  tabs.forEach(button => {
    if (button.dataset.tab === tab) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (actionName) [...page.querySelectorAll('[data-action]:enabled')].find(button =>
    button.dataset.action === actionName && button.dataset.index === index)?.focus({ preventScroll: true });
}

function rollDamage(expression, critical, sneak = 0) {
  const [, count, sides, bonus] = expression.match(dicePattern);
  const copies = critical ? 2 : 1;
  const results = Array.from({ length: Number(count) * copies }, () => die(Number(sides)));
  const extra = Array.from({ length: sneak * copies }, () => die(6));
  const total = Math.max(0, [...results, ...extra].reduce((sum, item) => sum + item, Number(bonus || 0)));
  return `${total} (${results.join(' + ')}${extra.length ? ' · furtivo ' + extra.join(' + ') : ''} ${signed(Number(bonus || 0))})`;
}

function showD20(roll) {
  const kept = roll.mode === 'adv' ? Math.max(...roll.dice) :
    roll.mode === 'dis' ? Math.min(...roll.dice) : roll.dice[0];
  const natural = roll.attack && kept === 20 ? ' · crítico' : roll.attack && kept === 1 ? ' · fallo automático' : '';
  return `${roll.label} · ${kept + roll.bonus} (d20 ${roll.dice.join(' / ')} → ${kept} ${signed(roll.bonus)})${natural}`;
}

function rollD20(label, bonus, attack = false, rollMode = mode) {
  latestRoll = { label, bonus, attack, mode: rollMode, dice: rollMode === 'normal' ? [die(20)] : [die(20), die(20)] };
  return showD20(latestRoll);
}

tabs.forEach(button => button.addEventListener('click', () => {
  tab = button.dataset.tab;
  render();
  window.scrollTo(0, 0);
  page.focus({ preventScroll: true });
}));

healthForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(healthForm, event.submitter);
  const change = Number(data.get('change'));
  if (![-1, 1].includes(change)) return;
  const before = state.hp;
  state.hp = Math.max(0, Math.min(state.max, before + change * Number(data.get('amount'))));
  save(`${change < 0 ? 'Daño' : 'Curación'} · ${Math.abs(state.hp - before)} PG · ${state.hp}/${state.max}`);
  healthForm.reset();
  if (tab === 'combat' || tab === 'journal') render();
  else renderVitals();
});

page.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form, event.submitter);
  let message;
  if (form.dataset.form === 'sheet') {
    const oldLevel = state.level;
    const oldProf = state.prof;
    for (const fieldName of ['level', 'max', 'ac', 'initiative', 'prof', 'sneak']) state[fieldName] = Number(data.get(fieldName));
    state.hp = Math.min(state.hp, state.max);
    state.hd = Math.max(0, Math.min(state.level, state.hd + state.level - oldLevel));
    state.luck = Math.max(0, Math.min(state.prof, state.luck + state.prof - oldProf));
    state.scores = attributes.map((_, index) => Number(data.get('score' + index)));
    state.ranks = skills.map((_, index) => Number(data.get('rank' + index)));
    state.profNotes = data.get('profNotes');
    message = 'Ficha actualizada';
  } else {
    const index = Number(form.dataset.index);
    const name = data.get('name').trim();
    if (!name) return;
    const weapon = { name, attack: Number(data.get('attack')), damage: data.get('damage'), eligible: data.has('eligible') };
    if (index < 0) state.weapons.push(weapon);
    else state.weapons[index] = weapon;
    message = 'Arma guardada · ' + name;
  }
  save(message);
  render();
});

page.addEventListener('input', event => {
  const note = event.target.dataset.note;
  if (note) {
    state[note] = event.target.value;
    save();
  }
});

page.addEventListener('change', async event => {
  if (event.target.id === 'mode') mode = event.target.value;
  if (event.target.id !== 'import' || !event.target.files.length) return;
  try {
    const replacement = JSON.parse(await event.target.files[0].text());
    if (!valid(replacement)) throw new Error('invalid');
    if (confirm('¿Sustituir la ficha y el historial actuales por esta copia?')) {
      state = replacement;
      latestRoll = null;
      save('Copia importada');
      render();
    }
  } catch {
    status.textContent = 'Archivo inválido. Selecciona una copia exportada por la aplicación.';
  } finally {
    event.target.value = '';
  }
});

page.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const task = button.dataset.action;
  const index = Number(button.dataset.index);
  const weapon = state.weapons[index];
  let message;
  switch (task) {
    case 'initiative':
      message = rollD20('Iniciativa', state.initiative);
      break;
    case 'ability':
      save(rollD20(attributes[index], mod(state.scores[index])));
      return;
    case 'skill': {
      const [label, ability] = skills[index];
      save(rollD20(label, mod(state.scores[ability]) + state.ranks[index] * state.prof));
      return;
    }
    case 'attack':
      message = rollD20(weapon.name, weapon.attack, true);
      break;
    case 'damage':
    case 'critical': {
      const sneak = page.querySelector(`[data-sneak="${index}"]`)?.checked && !state.furtiveUsed ? state.sneak : 0;
      if (sneak) state.furtiveUsed = true;
      message = `${weapon.name} · ${task === 'critical' ? 'Crítico' : 'Daño'} · ${rollDamage(weapon.damage, task === 'critical', sneak)}`;
      break;
    }
    case 'bonus':
      state.bonus = true;
      message = index === 2 ? rollD20('Esconderse · Sigilo (CD 15)', mod(state.scores[1]) + state.ranks[3] * state.prof) :
        ['Correr · movimiento adicional igual a tu velocidad', 'Retirarse · evita ataques de oportunidad durante este turno'][index];
      break;
    case 'turn':
      state.bonus = false;
      state.furtiveUsed = false;
      latestRoll = null;
      message = 'Nuevo turno';
      break;
    case 'luck-own':
      if (!state.luck || !latestRoll || latestRoll.mode === 'adv') return;
      state.luck--;
      if (latestRoll.mode === 'dis') latestRoll = { ...latestRoll, mode: 'normal', dice: [latestRoll.dice[0]] };
      else latestRoll = { ...latestRoll, mode: 'adv', dice: [...latestRoll.dice, die(20)] };
      message = 'Lucky · ' + showD20(latestRoll);
      latestRoll = null;
      break;
    case 'luck-other':
      state.luck--;
      message = 'Lucky · desventaja al ataque enemigo';
      break;
    case 'short': {
      if (!confirm('¿Ha terminado el descanso corto de una hora? Puedes gastar más dados repitiendo esta acción.')) return;
      const rolled = die(8);
      const before = state.hp;
      state.hd--;
      state.hp = Math.min(state.max, state.hp + Math.max(1, rolled + mod(state.scores[2])));
      message = `Descanso corto · d8 ${rolled} ${signed(mod(state.scores[2]))} · +${state.hp - before} PG`;
      break;
    }
    case 'long':
      if (!confirm('¿Ha terminado el descanso largo y se cumplen sus requisitos en partida?')) return;
      state.hp = state.max;
      state.hd = state.level;
      state.luck = state.prof;
      state.bonus = false;
      state.furtiveUsed = false;
      latestRoll = null;
      message = 'Descanso largo · PG, dados de golpe y Lucky recuperados';
      break;
    case 'remove':
      if (!confirm('¿Eliminar esta arma?')) return;
      state.weapons.splice(index, 1);
      message = 'Arma eliminada · ' + weapon.name;
      break;
    case 'remove-history': {
      const entry = state.history[index];
      if (!entry || !confirm('¿Borrar esta entrada del historial? Los PG y recursos se conservan.')) return;
      state.history.splice(index, 1);
      status.textContent = 'Entrada borrada del historial.';
      save();
      render();
      const nextIndex = Math.min(index, state.history.length - 1);
      const next = page.querySelector(`[data-action="remove-history"][data-index="${nextIndex}"]`);
      (next || page.querySelector('#history summary')).focus({ preventScroll: true });
      return;
    }
    case 'export': {
      const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'hernan-el-errante.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    default:
      return;
  }
  save(message);
  render();
});

render();
