'use strict';

const key = 'hernan-errante-v1';
const attributes = ['Fuerza', 'Destreza', 'Constitución', 'Inteligencia', 'Sabiduría', 'Carisma'];
const attributeIcons = ['✊', '🪶', '🛡', '📖', '👁', '🎭'];
const weaponIcons = { dagger: '🗡', crossbow: '🏹', sword: '⚔', bow: '🏹', other: '⚒' };
const icon = symbol => `<span class="sheet-icon" aria-hidden="true">${symbol}</span>`;
const skills = [['Atletismo', 0], ['Acrobacias', 1], ['Juego de manos', 1], ['Sigilo', 1],
  ['Arcana', 3], ['Historia', 3], ['Investigación', 3], ['Naturaleza', 3], ['Religión', 3],
  ['Medicina', 4], ['Percepción', 4], ['Perspicacia', 4], ['Supervivencia', 4],
  ['Trato con animales', 4], ['Engaño', 5], ['Interpretación', 5], ['Intimidación', 5], ['Persuasión', 5]];
const paperRanks = [0, 1, 1, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0];
const paperWeapons = [
  { name: 'Daga', quantity: 8, attack: 5, damage: '1d4+3', eligible: true, type: 'Perforante', range: '6 / 18 m (arrojada)', artwork: 'dagger' },
  { name: 'Ballesta', quantity: 1, attack: 3, damage: '1d8+3', eligible: true, type: 'Perforante', range: '', artwork: 'crossbow' }
];
const profileLabels = {
  species: 'Especie', background: 'Trasfondo', alignment: 'Alineamiento', player: 'Jugador',
  xp: 'Experiencia', speed: 'Velocidad', passive: 'Percepción pasiva de la hoja',
  age: 'Edad', height: 'Altura', weight: 'Peso', eyes: 'Ojos', skin: 'Piel', hair: 'Pelo',
  armorName: 'Armadura equipada', armorBase: 'Armadura (CA)', armorDex: 'Destreza (CA)',
  shield: 'Escudo (CA)', otherAc: 'Otros (CA)',
  story: 'Historia', personality: 'Rasgos de personalidad', ideals: 'Ideales', bonds: 'Vínculos',
  flaws: 'Defectos', traits: 'Rasgos y atributos adicionales', allies: 'Aliados y organizaciones',
  coins: 'Monedas (PC, PP, PO y PPT)', attunement: 'Objetos sintonizados', treasure: 'Tesoro',
  magicAbility: 'Aptitud mágica', spellDc: 'CD de conjuro', spellAttack: 'Ataque mágico',
  resources: 'Recursos, cargas y otras capacidades'
};
const paperProfile = {
  species: 'Humano', background: 'Wayfarer · Viajero buscavidas', alignment: 'Caótico bueno',
  player: 'Alex', xp: '0', speed: '9 m (30 pies)', passive: '14',
  age: '28', height: '1,78 m', weight: '74 kg', eyes: 'Castaños', skin: 'Ligeramente bronceada',
  hair: 'Castaño oscuro, ligeramente despeinado', armorName: '', armorBase: '13', armorDex: '1', shield: '', otherAc: '',
  story: 'Hernán abandonó voluntariamente su hogar siendo joven para conocer mundo. Ha recorrido numerosos reinos y aprendió a sobrevivir mediante el ingenio, el sigilo y pequeños trabajos de dudosa reputación. Su procedencia exacta sigue siendo un misterio, en parte porque disfruta que así sea.',
  personality: 'Sociable, observador, curioso y bromista. Habla con un castellano antiguo y se vuelve exageradamente solemne en situaciones absurdas.',
  ideals: 'Libertad, aventura y descubrimiento. Cree que una buena historia vale más que una bolsa de monedas.',
  bonds: 'Quentín le reveló rumores de un tesoro del Barón como pago por un favor de dudosa legalidad.',
  flaws: 'Su curiosidad puede más que su prudencia. Le cuesta resistirse a un misterio y a veces exagera sus historias hasta contradecirse.',
  traits: '', allies: '', coins: '', attunement: '', treasure: '', magicAbility: '', spellDc: '', spellAttack: '', resources: ''
};
const profileGroups = {
  identity: ['species', 'background', 'alignment', 'player', 'xp', 'speed', 'passive', 'age', 'height', 'weight', 'eyes', 'skin', 'hair'],
  narrative: ['story', 'personality', 'ideals', 'bonds', 'flaws', 'traits', 'allies'],
  equipment: ['armorName', 'armorBase', 'armorDex', 'shield', 'otherAc', 'coins', 'attunement', 'treasure'],
  magic: ['magicAbility', 'spellDc', 'spellAttack', 'resources']
};
const initial = {
  version: 1, hp: 16, max: 16, level: 2, ac: 14, initiative: 3, prof: 2,
  scores: [8, 17, 13, 12, 15, 10], ranks: paperRanks, hd: 2, luck: 2,
  sneak: 1, bonus: false, furtiveUsed: false,
  weapons: paperWeapons, inspiration: true, equipped: 0, armorArt: 'none',
  saves: attributes.map(() => false), deaths: [0, 0],
  slots: Array.from({ length: 9 }, () => [0, 0]), profile: paperProfile,
  pack: 'Tarjeta de trabajo\nTarjeta de biblioteca estatal', notes: 'Sesión 1\nHernán recogió una ballesta de una armadura.\nVolpe: pueblo pequeño con una taberna, atendida por Fabio.\nCerca de Celena.\n\nPista pendiente\nRecoger la herencia de Quentín en la calle Mayor.',
  profNotes: '', history: []
};
const page = document.querySelector('#page');
const status = document.querySelector('#status');
const healthForm = document.querySelector('#health');
const hp = document.querySelector('#hp');
const hpBar = document.querySelector('#hp-bar');
const defenses = document.querySelector('#defenses');
const inspiration = document.querySelector('#inspiration');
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
const weaponArt = { dagger: 'Daga', crossbow: 'Ballesta', sword: 'Espada', bow: 'Arco', other: 'Otra arma' };
const armorArt = { none: 'Ropa de viaje', leather: 'Cuero', chain: 'Malla', plate: 'Placas' };
const hasKey = (object, name) => Object.hasOwn(object, name);

function upgrade(data) {
  if (!valid(data)) return null;
  const defaults = structuredClone(initial);
  const legacy = !hasKey(data, 'profile');
  const updated = { ...defaults, ...data, profile: { ...defaults.profile, ...data.profile } };
  if (legacy && data.profNotes === 'Competencias exactas pendientes de confirmar.') {
    if (data.ranks.every(rank => rank === 0)) updated.ranks = defaults.ranks;
    updated.profNotes = '';
  }
  if (legacy && data.weapons.length === 1 && data.weapons[0].name === 'Ballesta (tipo pendiente)' &&
      !data.weapons[0].damage && data.weapons[0].attack === 3 && data.weapons[0].eligible) {
    updated.weapons = defaults.weapons;
  }
  if (legacy && !data.pack) updated.pack = defaults.pack;
  if (legacy && data.notes === 'Sesión 1\nHernán recogió una ballesta de una armadura.\n\nPista pendiente\nRecoger la herencia en la calle Mayor.') updated.notes = defaults.notes;
  if (legacy && !updated.weapons.length) updated.equipped = -1;
  updated.weapons = updated.weapons.map(weapon => ({ quantity: 1, type: '', range: '', artwork: 'other', ...weapon }));
  const validPair = (pair, max) => Array.isArray(pair) && pair.length === 2 && pair.every(value => number(value, 0, max));
  if (typeof updated.inspiration !== 'boolean' || !number(updated.equipped, -1, updated.weapons.length - 1) ||
      !hasKey(armorArt, updated.armorArt) || !Array.isArray(updated.saves) || updated.saves.length !== 6 ||
      !updated.saves.every(value => typeof value === 'boolean') || !validPair(updated.deaths, 3) ||
      !Array.isArray(updated.slots) || updated.slots.length !== 9 ||
      !updated.slots.every(pair => validPair(pair, 9) && pair[1] <= pair[0]) ||
      !Object.keys(profileLabels).every(fieldName => isText(updated.profile[fieldName])) ||
      !updated.weapons.every(weapon => number(weapon.quantity, 1, 999) &&
        isText(weapon.type) && isText(weapon.range) && hasKey(weaponArt, weapon.artwork))) return null;
  return updated;
}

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
  const upgraded = upgrade(saved);
  if (upgraded) state = upgraded;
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
  if (message) status.textContent = message;
  scheduleCloudSave();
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
  inspiration.setAttribute('aria-pressed', String(state.inspiration));
  inspiration.textContent = state.inspiration ? '◆ Inspiración disponible' : '◇ Sin inspiración';
}

function portrait() {
  const weapon = state.weapons[state.equipped];
  const armor = state.profile.armorName || armorArt[state.armorArt];
  return `<section class="portrait-panel"><figure class="portrait level-${Math.min(4, Math.ceil(state.level / 5))}">
    <div class="portrait-art"><img src="hernan.png" alt="Retrato ilustrado de Hernán el Errante" width="1536" height="1024">
      <span class="portrait-armor ${state.armorArt}" aria-hidden="true"></span>
      ${weapon ? `<span class="portrait-weapon ${weapon.artwork}" aria-hidden="true"></span>` : ''}
      <span class="portrait-level">Nivel ${state.level}</span>
    </div><figcaption>${escape(armor)} · ${escape(weapon?.name || 'Sin arma equipada')}</figcaption></figure>
    <div><h2>Hernán el Errante</h2><p>${escape(state.profile.species)} · Pícaro · ${escape(state.profile.alignment)}</p>
    <p><a href="hernan.png" target="_blank" rel="noopener">Ver lámina completa</a></p>
    <div class="row"><button type="button" data-go="sheet">Ver atributos</button>
      <button type="button" data-go="weapons">Ver armas</button></div></div></section>`;
}

function combat() {
  return `${portrait()}<section><h2>Tiradas de combate</h2>
      ${rollModeControl()}
      ${action('initiative', 'Iniciativa')}
      ${state.weapons.map((weapon, index) => `<div class="weapon-card"><h3>${icon(weaponIcons[weapon.artwork])} ${escape(weapon.name)}${weapon.quantity > 1 ? ' ×' + weapon.quantity : ''}${state.equipped === index ? ' · Equipada' : ''}</h3>
        <p>${escape([weapon.type, weapon.range].filter(Boolean).join(' · '))}</p><div class="row">
        ${action('attack', 'Ataque ' + signed(weapon.attack), `data-index="${index}"`)}
        ${action('damage', 'Daño ' + escape(weapon.damage), `data-index="${index}" ${disabled(!weapon.damage)}`)}
        ${action('critical', 'Crítico', `data-index="${index}" ${disabled(!weapon.damage)}`)}
        </div>${weapon.eligible && weapon.damage && state.sneak ? `<label><input type="checkbox" data-sneak="${index}" ${disabled(state.furtiveUsed)}> Añadir furtivo (${state.sneak}d6) si cumple las condiciones</label>` : ''}</div>`).join('')}
      <p>Aplica el furtivo tras impactar, una vez por turno, con arma sutil o a distancia. Requiere ventaja, o un aliado elegible a 1,5 m del objetivo y que no tengas desventaja.</p>
    </section>
    <section><h2>Acción Astuta</h2><p>${state.bonus ? 'Acción adicional usada' : 'Acción adicional disponible'}</p>
      <div class="row">${['Correr', 'Retirarse', 'Esconderse'].map((label, index) => action('bonus', label, `data-index="${index}" ${disabled(state.bonus || state.level < 2)}`)).join('')}
      ${action('turn', 'Nuevo turno')}</div></section>
    <section><h2>Lucky · ${state.luck} / ${state.prof}</h2>
      <div class="row">${action('luck-own', 'Dar ventaja al último d20', disabled(!state.luck || !latestRoll || latestRoll.mode === 'adv'))}
      ${action('luck-other', 'Desventaja al atacante', disabled(!state.luck))}</div></section>
    <section><h2>Descansos</h2><p>Dados de golpe disponibles · ${state.hd}d8 de ${state.level}d8</p>
      <div class="row">${action('short', 'Descanso corto · gastar 1d8', disabled(!state.hd || !state.hp || state.hp === state.max))}
      ${action('long', 'Descanso largo', disabled(!state.hp))}</div>
      <p>Corto de 1 hora. Largo de 8 horas y al menos 16 horas desde el final del anterior, según el tiempo en partida.</p></section>
    <section><h2>Salvaciones contra muerte</h2><div class="row">
      ${state.deaths.map((value, index) => {
        const label = index === 0 ? 'Éxitos' : 'Fallos';
        return `<div><strong>${label} · ${value}/3</strong><div class="row">
        ${action('death-down', '−', `data-index="${index}" aria-label="Quitar un punto de ${label.toLowerCase()}" ${disabled(!value)}`)}
        ${action('death-up', '+', `data-index="${index}" aria-label="Sumar un punto de ${label.toLowerCase()}" ${disabled(value === 3)}`)}</div></div>`;
      }).join('')}</div></section>${history()}`;
}

function history() {
  return `<details id="history"><summary>Historial (${state.history.length})</summary><ol>${state.history.map((entry, index) =>
    `<li><div class="history-entry"><span>${escape(new Date(entry.date).toLocaleString('es-ES'))} · ${escape(entry.message)}</span>
      ${action('remove-history', 'Borrar', `data-index="${index}" aria-label="Borrar entrada: ${escape(entry.message)}"`)}</div></li>`).join('')}</ol></details>`;
}

function abilityCards() {
  return state.scores.map((score, index) => {
    const label = attributes[index];
    const saveBonus = mod(score) + (state.saves[index] ? state.prof : 0);
    return `<article class="ability-card"><div class="ability-score">${icon(attributeIcons[index])}<h3>${label}</h3><strong>${score}</strong>
      ${action('ability', signed(mod(score)), `data-index="${index}" aria-label="Tirar ${label} ${signed(mod(score))}"`)}
    </div><div class="ability-rolls">
      ${action('saving', `Salvación <strong>${signed(saveBonus)}</strong>`, `class="skill-roll" data-index="${index}" aria-label="Salvación de ${label} ${signed(saveBonus)}"`)}
      ${skills.map(([skill, ability], skillIndex) => ability === index ? action('skill',
        `${skill} <strong>${signed(mod(score) + state.ranks[skillIndex] * state.prof)}</strong>`,
        `class="skill-roll" data-index="${skillIndex}"`) : '').join('')}
    </div></article>`;
  }).join('');
}

function sheet() {
  return `<section><h2>Personaje · nivel ${state.level}</h2><div class="grid sheet-metrics">
    <div>Competencia <strong>${signed(state.prof)}</strong></div><div>Velocidad <strong>${escape(state.profile.speed)}</strong></div>
    <div>Percepción pasiva <strong>${escape(state.profile.passive)}</strong></div></div>
    ${rollModeControl()}<div class="grid abilities">${abilityCards()}</div>
    </section>
    <details><summary>Editar ficha y competencias</summary><form data-form="sheet"><div class="grid">
    ${field('level', 'Nivel de pícaro', state.level, 1, 20)}${field('max', 'PG máximos', state.max, 1, 999)}
    ${field('ac', 'Clase de armadura', state.ac, 0, 99)}${field('initiative', 'Iniciativa', state.initiative, -30, 30)}
    ${field('prof', 'Competencia', state.prof, 0, 9)}${field('sneak', 'Furtivo (d6)', state.sneak, 0, 10)}
    ${state.scores.map((score, index) => field('score' + index, attributes[index] + ' (' + signed(mod(score)) + ')', score, 1, 30)).join('')}
    ${field('hd', 'Dados de golpe disponibles (d8)', state.hd, 0, 20)}
    </div><p>Tough (Duro) aporta ${state.level * 2} PG al máximo. Inclúyelos en el total al editarlo.</p>
    <h3>Competencia en salvaciones</h3><div class="grid">${attributes.map((label, index) =>
      `<label><input type="checkbox" name="save${index}" ${state.saves[index] ? 'checked' : ''}> ${label}</label>`).join('')}</div>
    <h3>Habilidades</h3>
    <div class="grid">${skills.map(([label, ability], index) => `<div><label>${label}<select name="rank${index}">
      ${option(0, 'Base', state.ranks[index])}${option(1, 'Competencia', state.ranks[index])}
      ${option(2, 'Pericia', state.ranks[index])}</select></label></div>`).join('')}</div>
    <label>Otras competencias y rasgos<textarea name="profNotes">${escape(state.profNotes)}</textarea></label>
    <button class="primary">Guardar ficha</button></form></details>
    ${profileForm('identity', 'Identidad y aspecto')}${profileForm('narrative', 'Historia y personalidad', true)}
    ${profileForm('magic', 'Conjuros y recursos')}`;
}

function profileForm(group, title, multiline = false) {
  return `<details><summary>${title}</summary><form data-form="profile" data-group="${group}">
    <div class="${multiline ? '' : 'grid'}">${profileGroups[group].map(name => `<label>${profileLabels[name]}
      ${multiline || ['resources', 'attunement', 'treasure'].includes(name)
        ? `<textarea name="${name}">${escape(state.profile[name])}</textarea>`
        : `<input name="${name}" value="${escape(state.profile[name])}">`}</label>`).join('')}</div>
    ${group === 'equipment' ? `<label>Aspecto en el retrato<select name="armorArt">${Object.entries(armorArt).map(([value, label]) => option(value, label, state.armorArt)).join('')}</select></label>` : ''}
    ${group === 'magic' ? `<h3>Espacios de conjuro</h3><div class="grid">${state.slots.map(([total, spent], index) =>
      `<fieldset><legend>Nivel ${index + 1}</legend>${field('total' + index, 'Totales', total, 0, 9)}${field('spent' + index, 'Gastados', spent, 0, 9)}</fieldset>`).join('')}</div>` : ''}
    <button class="primary">Guardar</button></form></details>`;
}

function weaponForm(weapon, index) {
  return `<form data-form="weapon" data-index="${index}"><label>Nombre<input name="name" required maxlength="80" value="${escape(weapon.name)}"></label>
    <div class="row">${field('attack', 'Bonificador de ataque total', weapon.attack, -30, 30)}
    <label>Dados de daño<input name="damage" placeholder="1d8+3" pattern="([1-9]|[1-4][0-9]|50)d([1-9]|[1-9][0-9]|100)([+\\-][0-9]{1,3})?" value="${escape(weapon.damage)}"></label></div>
    <div class="grid">${field('quantity', 'Cantidad', weapon.quantity || 1, 1, 999)}
      <label>Tipo de daño<input name="type" value="${escape(weapon.type || '')}"></label>
      <label>Alcance<input name="range" value="${escape(weapon.range || '')}"></label>
      <label>Aspecto en el retrato<select name="artwork">${Object.entries(weaponArt).map(([value, label]) =>
        option(value, label, weapon.artwork || 'other')).join('')}</select></label></div>
    <label><input name="eligible" type="checkbox" ${weapon.eligible ? 'checked' : ''}> Sutil o a distancia</label>
    <button class="primary">${index < 0 ? 'Añadir arma' : 'Guardar arma'}</button>
    ${index < 0 ? '' : action('remove', 'Eliminar', `data-index="${index}"`)}</form>`;
}

const views = {
  combat, sheet,
  weapons: () => `<section><h2>Armas</h2>
    ${state.weapons.map((weapon, index) => `<div class="weapon-card"><h3>${icon(weaponIcons[weapon.artwork])} ${escape(weapon.name)} ×${weapon.quantity}</h3>
      <p>Ataque ${signed(weapon.attack)} · Daño ${escape(weapon.damage || '—')}${weapon.range ? ' · ' + escape(weapon.range) : ''}</p>
      ${action('equip', state.equipped === index ? 'Desequipar' : 'Equipar', `data-index="${index}" aria-pressed="${state.equipped === index}"`)}
      <details><summary>Editar ${escape(weapon.name)}</summary>${weaponForm(weapon, index)}</details></div>`).join('')}</section>
    <details><summary>Añadir arma</summary>${weaponForm({ name: '', attack: 0, damage: '', eligible: false }, -1)}</details>`,
  pack: () => `<section><h2>Inventario</h2><label>Objetos accesibles y equipados<textarea data-note="pack" placeholder="Añade tus objetos">${escape(state.pack)}</textarea></label></section>
    ${profileForm('equipment', 'Armadura, monedas y tesoro')}`,
  journal: () => `${journalEntry(escape)}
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

function navigate(destination) {
  tab = destination;
  render();
  window.scrollTo(0, 0);
  page.focus({ preventScroll: true });
}

tabs.forEach(button => button.addEventListener('click', () => navigate(button.dataset.tab)));

inspiration.addEventListener('click', () => {
  state.inspiration = !state.inspiration;
  save(state.inspiration ? 'Inspiración activada' : 'Inspiración retirada');
  renderVitals();
  refreshHistory();
});

function refreshHistory() {
  const previous = page.querySelector('#history');
  if (!previous) return;
  const template = document.createElement('template');
  template.innerHTML = history();
  const next = template.content.firstElementChild;
  next.open = previous.open;
  previous.replaceWith(next);
}

healthForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(healthForm, event.submitter);
  const change = Number(data.get('change'));
  if (![-1, 1].includes(change)) return;
  const before = state.hp;
  state.hp = Math.max(0, Math.min(state.max, before + change * Number(data.get('amount'))));
  const resetDeaths = before === 0 && state.hp > 0 && state.deaths.some(Boolean);
  if (resetDeaths) state.deaths = [0, 0];
  save(`${change < 0 ? 'Daño' : 'Curación'} · ${Math.abs(state.hp - before)} PG · ${state.hp}/${state.max}${resetDeaths ? ' · Salvaciones reiniciadas' : ''}`);
  healthForm.reset();
  if (tab === 'combat' || tab === 'journal') render();
  else renderVitals();
});

page.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form, event.submitter);
  const before = JSON.stringify(state);
  let message;
  if (form.dataset.form === 'sheet') {
    const oldLevel = state.level;
    const oldProf = state.prof;
    for (const fieldName of ['level', 'max', 'ac', 'initiative', 'prof', 'sneak']) state[fieldName] = Number(data.get(fieldName));
    state.hp = Math.min(state.hp, state.max);
    const enteredHd = Number(data.get('hd'));
    const availableHd = enteredHd === state.hd ? enteredHd + state.level - oldLevel : enteredHd;
    state.hd = Math.max(0, Math.min(state.level, availableHd));
    state.luck = Math.max(0, Math.min(state.prof, state.luck + state.prof - oldProf));
    state.scores = attributes.map((_, index) => Number(data.get('score' + index)));
    state.ranks = skills.map((_, index) => Number(data.get('rank' + index)));
    state.saves = attributes.map((_, index) => data.has('save' + index));
    state.profNotes = data.get('profNotes');
    const changes = [['level', 'Nivel'], ['max', 'PG máximos'], ['ac', 'CA'], ['initiative', 'Iniciativa'],
      ['prof', 'Competencia'], ['sneak', 'Furtivo (d6)'], ['hd', 'Dados de golpe']];
    const previous = JSON.parse(before);
    const differences = changes.filter(([name]) => previous[name] !== state[name])
      .map(([name, label]) => `${label} ${previous[name]} → ${state[name]}`);
    for (const [index, label] of attributes.entries()) {
      if (previous.scores[index] !== state.scores[index]) differences.push(`${label} ${previous.scores[index]} → ${state.scores[index]}`);
      if (previous.saves[index] !== state.saves[index]) differences.push(`Salvación de ${label}: competencia ${state.saves[index] ? 'añadida' : 'retirada'}`);
    }
    skills.forEach(([label], index) => {
      if (previous.ranks[index] !== state.ranks[index]) differences.push(`${label}: ${['base', 'competencia', 'pericia'][state.ranks[index]]}`);
    });
    if (previous.profNotes !== state.profNotes) differences.push('Otras competencias y rasgos');
    message = 'Ficha · ' + differences.join(' · ');
  } else if (form.dataset.form === 'profile') {
    const group = form.dataset.group;
    const changed = profileGroups[group].filter(name => state.profile[name] !== data.get(name));
    for (const name of changed) state.profile[name] = data.get(name);
    const labels = changed.map(name => profileLabels[name]);
    if (group === 'equipment' && state.armorArt !== data.get('armorArt')) {
      state.armorArt = data.get('armorArt');
      labels.push('Aspecto: ' + armorArt[state.armorArt]);
    }
    if (group === 'magic') {
      state.slots = state.slots.map(([oldTotal, oldSpent], index) => {
        const total = Number(data.get('total' + index));
        const spent = Math.min(total, Number(data.get('spent' + index)));
        if (oldTotal !== total || oldSpent !== spent) labels.push(`Espacios de nivel ${index + 1}: ${spent}/${total} gastados`);
        return [total, spent];
      });
    }
    message = 'Campos actualizados · ' + labels.join(' · ');
  } else {
    const index = Number(form.dataset.index);
    const name = data.get('name').trim();
    if (!name) return;
    const damage = data.get('damage').trim();
    if (damage && !dicePattern.test(damage)) {
      status.textContent = 'Escribe el daño en formato de dados, por ejemplo 1d8+3.';
      return;
    }
    const weapon = { name, attack: Number(data.get('attack')), damage, eligible: data.has('eligible'),
      quantity: Number(data.get('quantity')), type: data.get('type').trim(), range: data.get('range').trim(), artwork: data.get('artwork') };
    if (index < 0) {
      state.equipped = state.weapons.length;
      state.weapons.push(weapon);
    }
    else state.weapons[index] = weapon;
    message = index < 0 ? 'Arma añadida y equipada · ' + name : 'Arma actualizada · ' + name;
  }
  if (before === JSON.stringify(state)) return;
  save(message);
  render();
});
page.addEventListener('input', event => {
  const note = event.target.dataset.note;
  if (note) {
    event.target.dataset.edited = 'true';
    state[note] = event.target.value;
    save();
  }
});

page.addEventListener('change', async event => {
  if (event.target.id === 'mode') mode = event.target.value;
  if (event.target.dataset.edited) {
    delete event.target.dataset.edited;
    save(event.target.dataset.note === 'pack' ? 'Inventario actualizado' : 'Diario actualizado');
    refreshHistory();
  }
  if (event.target.id !== 'import' || !event.target.files.length) return;
  try {
    const replacement = upgrade(JSON.parse(await event.target.files[0].text()));
    if (!replacement) throw new Error('invalid');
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
  const journalButton = event.target.closest('[data-journal-step]');
  if (journalButton && tab === 'journal') {
    const step = Number(journalButton.dataset.journalStep);
    journalPage = Math.max(0, Math.min(journalDays.length - 1, journalPage + step));
    const book = page.querySelector('.journal-book');
    book.outerHTML = journalEntry(escape);
    const replacement = page.querySelector('.journal-book');
    const next = replacement.querySelector(`[data-journal-step="${step}"]:enabled`);
    (next || replacement.querySelector('h3')).focus({ preventScroll: true });
    return;
  }
  const shortcut = event.target.closest('[data-go]');
  if (shortcut) {
    navigate(shortcut.dataset.go);
    return;
  }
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
    case 'saving':
      save(rollD20('Salvación de ' + attributes[index], mod(state.scores[index]) + (state.saves[index] ? state.prof : 0)));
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
      state.slots = state.slots.map(([total]) => [total, 0]);
      state.deaths = [0, 0];
      state.inspiration = true;
      state.bonus = false;
      state.furtiveUsed = false;
      latestRoll = null;
      message = 'Descanso largo · PG, dados de golpe, Lucky y espacios recuperados · Inspiración disponible';
      break;
    case 'equip':
      state.equipped = state.equipped === index ? -1 : index;
      message = (state.equipped === -1 ? 'Arma desequipada · ' : 'Arma equipada · ') + weapon.name;
      break;
    case 'death-down':
    case 'death-up':
      state.deaths[index] += task === 'death-up' ? 1 : -1;
      message = `Salvaciones contra muerte · ${state.deaths[0]}/3 éxitos · ${state.deaths[1]}/3 fallos`;
      break;
    case 'remove':
      if (!confirm('¿Eliminar esta arma?')) return;
      state.weapons.splice(index, 1);
      if (state.equipped === index) state.equipped = -1;
      else if (state.equipped > index) state.equipped--;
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
