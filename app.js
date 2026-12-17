import { cases, regions, fx, ladder } from './referentes.js?v=a8731e816c82';

const byId = (id) => document.getElementById(id);
const clean = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const num = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const originalMoney = (value, currency) => `${currency === 'GBP' ? '£' : 'R$ '}${num.format(value)}`;
const asUsd = (value, currency) => {
  const amount = currency === 'BRL' ? value / fx.brlPerUsd :
    currency === 'GBP' ? value * fx.brlPerGbp / fx.brlPerUsd : value;
  return `US$${num.format(amount)}`;
};

function price(offer) {
  const usd = asUsd(offer.amount, offer.currency);
  const max = offer.max ? `–${asUsd(offer.max, offer.currency)}` : '';
  const original = offer.currency === 'USD' ? '' : originalMoney(offer.amount, offer.currency)
    + (offer.max ? `–${originalMoney(offer.max, offer.currency)}` : '');
  return { display: `${original ? '≈ ' : ''}${usd}${max}`, note: [original, offer.context].filter(Boolean).join(' · ') };
}

function out(label, href) {
  return `<a href="${clean(href)}" target="_blank" rel="noopener noreferrer">${clean(label)} <span aria-hidden="true">↗</span></a>`;
}

function renderOffers(item) {
  if (!item.offers.length) return '<p>Precio vigente sin confirmar. Consulta la fuente de la oferta.</p>';
  return `<ul class="offer-list">${item.offers.map((offer) => {
    const value = price(offer);
    return `<li><span>${clean(offer.name)}</span><strong>${clean(value.display)}</strong>${value.note ? `<small>${clean(value.note)}</small>` : ''}</li>`;
  }).join('')}</ul>`;
}

const sections = ['inicio', 'referentes', 'comparar', 'ofertas', 'sesiones'];
let previousSection = null;
const catalog = { region: 'Todos', query: '', selected: cases[0].id };

function navigate() {
  const hash = location.hash.slice(1);
  const [part, id] = hash.split('/');
  const active = sections.includes(part) ? part : 'inicio';
  if (hash === 'contenido') return;
  for (const name of sections) {
    const current = name === active;
    byId(`vista-${name}`).hidden = !current;
    const link = document.querySelector(`nav a[href="#${name}"]`);
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (active === 'referentes' && cases.some((item) => item.id === id)) {
    catalog.selected = id;
    catalog.region = 'Todos';
    catalog.query = '';
    byId('buscar').value = '';
    renderCatalog();
  }
  if (previousSection && previousSection !== active) {
    window.scrollTo(0, 0);
    byId(`titulo-${active}`).focus({ preventScroll: true });
  }
  previousSection = active;
}

function renderFilters() {
  byId('filtros').innerHTML = ['Todos', ...regions].map((region) =>
    `<button type="button" data-region="${clean(region)}" aria-pressed="${region === catalog.region}">${clean(region)}</button>`).join('');
}

function renderDossier(item) {
  const chain = item.route.map((step, i) => `<li><span>${clean(step)}</span>${i < item.route.length - 1 ? '<span class="route-arrow" aria-hidden="true">→</span>' : ''}</li>`).join('');
  return `<div class="label">${clean(item.country)}</div>
    <h2 tabindex="-1">${clean(item.name)}</h2>
    <p class="lead">${clean(item.method)}</p>
    <div class="link-row">${[['Sitio oficial', item.web], ...item.social].map(([label, href]) => out(label, href)).join('')}</div>
    <div class="dossier-block"><h3>Valor gratuito</h3><p>${clean(item.free)}</p>
      <ol class="route" aria-label="Recorrido hacia la compra">${chain}</ol></div>
    <div class="dossier-block"><h3>Qué vende y cómo</h3><p>${clean(item.sale)}</p>${renderOffers(item)}
      <p class="evidence">${clean(item.evidence)}</p></div>
    <div class="dossier-block"><h3>Por qué podrían comprar</h3><p>${clean(item.why)}</p>
      <p class="evidence"><strong>Evidencia.</strong> ${clean(item.proof)}</p></div>
    <div class="dossier-block"><h3>Para Dogma</h3><p>${clean(item.transfer)}</p></div>
    <div class="dossier-block"><h3>Fuentes</h3><div class="link-row">${item.sources.map(([label, href]) => out(label, href)).join('')}</div></div>`;
}

function renderCatalog() {
  renderFilters();
  const visible = cases.filter((item) => (catalog.region === 'Todos' || item.region === catalog.region)
    && normalize([item.name, item.country, item.method, item.sale, item.free].join(' ')).includes(normalize(catalog.query)));
  const item = visible.find(({id}) => id === catalog.selected) ?? visible[0];
  byId('conteo').textContent = `${visible.length} de ${cases.length} referentes`;
  byId('caso').hidden = !item;
  if (!item) {
    byId('lista-casos').innerHTML = '<p class="empty">No hay coincidencias. Cambia la búsqueda o la región.</p>';
    return;
  }
  catalog.selected = item.id;
  byId('lista-casos').innerHTML = visible.map((entry) =>
    `<button class="case-button" data-case="${entry.id}" type="button" aria-pressed="${entry.id === item.id}" aria-controls="caso"><span class="stamp ${entry.tone}" aria-hidden="true">${entry.initials}</span><span><strong>${clean(entry.name)}</strong><small>${clean(entry.country)}</small></span></button>`).join('');
  byId('caso').innerHTML = renderDossier(item);
}

byId('filtros').addEventListener('click', (event) => {
  const button = event.target.closest('[data-region]');
  if (!button) return;
  if (location.hash.includes('/')) history.replaceState(null, '', '#referentes');
  catalog.region = button.dataset.region;
  renderCatalog();
  byId('filtros').querySelector('[aria-pressed="true"]').focus();
});
byId('lista-casos').addEventListener('click', (event) => {
  const button = event.target.closest('[data-case]');
  if (!button) return;
  catalog.selected = button.dataset.case;
  history.replaceState(null, '', `#referentes/${catalog.selected}`);
  renderCatalog();
  byId('caso').querySelector('h2').focus();
});
byId('buscar').addEventListener('input', (event) => {
  catalog.query = event.target.value.trim();
  if (location.hash.includes('/')) history.replaceState(null, '', '#referentes');
  renderCatalog();
});
byId('tipo-cambio').innerHTML = `Precios convertidos con la PTAX de venta del ${fx.date}. US$1 = R$${fx.brlPerUsd.toLocaleString('es-CO')}. £1 = R$${fx.brlPerGbp.toLocaleString('es-CO')}. Las cifras originales figuran junto al equivalente en USD. ${out('Ver tipo de cambio', fx.source)}`;
renderCatalog();

const selectA = byId('comparar-a');
const selectB = byId('comparar-b');
for (const select of [selectA, selectB]) {
  select.innerHTML = cases.map((item) => `<option value="${item.id}">${clean(item.name)}</option>`).join('');
  select.addEventListener('change', renderComparison);
}
selectB.value = 'acer';

function renderComparison() {
  const first = cases.find((item) => item.id === selectA.value);
  const second = cases.find((item) => item.id === selectB.value);
  if (first === second) {
    byId('comparacion').innerHTML = '<p class="notice">Elige dos marcas distintas para ver la comparación.</p>';
    return;
  }
  const rows = [
    ['Enfoque comercial', (item) => `<p>${clean(item.method)}</p>`],
    ['Valor gratuito', (item) => `<p>${clean(item.free)}</p>`],
    ['Oferta y precios en USD', renderOffers],
    ['Hipótesis de compra', (item) => `<p>${clean(item.why)}</p>`],
    ['Evidencia de escala', (item) => `<p>${clean(item.evidence)}</p>`],
    ['Aplicación a Dogma', (item) => `<p>${clean(item.transfer)}</p>`],
  ];
  byId('comparacion').innerHTML = `<div class="pair">${[first, second].map((item) =>
    `<a class="compare-title" href="#referentes/${item.id}"><strong>${clean(item.name)}</strong><small>${clean(item.country)}</small></a>`).join('')}</div>`
    + rows.map(([heading, contents]) => `<section class="compare-row"><h2>${heading}</h2><div class="pair">${[first, second].map((item) =>
      `<div><span class="visually-hidden">${clean(item.name)}</span>${contents(item)}</div>`).join('')}</div></section>`).join('');
}
renderComparison();

byId('escalera').innerHTML = ladder.map((step) => `<details ${step.id === 'live' ? 'open' : ''}>
  <summary>${clean(step.offer)} <span>${clean(step.price)}</span></summary>
  <dl>${[
    ['Papel', step.title], ['Para quién', step.who], ['Problema', step.problem],
    ['Qué recibe', step.delivery], ['Señal para avanzar', step.signal], ['Costo de entrega', step.cost],
  ].map(([label, value]) => `<dt>${label}</dt><dd>${clean(value)}</dd>`).join('')}</dl></details>`).join('');

const storageKey = 'dogma-estrategia-sesiones-v1';
const editor = byId('editor');
const statusLine = byId('estado-sesiones');
const formatDate = (date) => new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
let published = [];
let drafts = [];
let editing = null;

function validSessions(value) {
  return Array.isArray(value) && value.every((session) => session && typeof session.id === 'string'
    && typeof session.title === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(session.date)
    && !Number.isNaN(Date.parse(session.date)) && typeof session.status === 'string'
    && Array.isArray(session.decisions) && session.decisions.every((line) => typeof line === 'string')
    && Array.isArray(session.tasks) && session.tasks.every((task) => task && typeof task.title === 'string'
      && typeof task.owner === 'string' && typeof task.status === 'string'
      && (!task.due || (/^\d{4}-\d{2}-\d{2}$/.test(task.due) && !Number.isNaN(Date.parse(task.due))))));
}

function restoreDrafts() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return validSessions(value) ? value : [];
  } catch {
    statusLine.textContent = 'No se pudieron leer los borradores de este navegador.';
    return [];
  }
}
drafts = restoreDrafts();

function visibleSessions() {
  return [...new Map([...published, ...drafts].map((session) => [session.id, session])).values()]
    .sort((a, b) => a.date.localeCompare(b.date));
}

function renderSessions() {
  const items = visibleSessions();
  byId('exportar').disabled = drafts.length === 0;
  byId('sesiones-lista').innerHTML = items.length ? items.map((session) => {
    const local = drafts.some(({id}) => id === session.id);
    const decisions = session.decisions.length ? `<ul>${session.decisions.map((item) => `<li>${clean(item)}</li>`).join('')}</ul>` : '<p>Por registrar.</p>';
    const tasks = session.tasks.length ? `<ul>${session.tasks.map((task) => `<li><strong>${clean(task.title)}</strong> · ${clean(task.owner)} · ${clean(task.status)}${task.due ? ` · ${clean(formatDate(task.due))}` : ''}</li>`).join('')}</ul>` : '<p>Por registrar.</p>';
    return `<details ${local ? 'open' : ''}><summary><time datetime="${clean(session.date)}">${clean(formatDate(session.date))}</time>
      ${clean(session.title)} <small>${clean(session.status)}</small>${local ? '<small>Borrador local</small>' : ''}</summary>
      <div class="session-body"><h3>Decisiones</h3>${decisions}<h3>Tareas</h3>${tasks}
      <div class="actions"><button type="button" class="button secondary" data-edit="${clean(session.id)}">Editar como borrador</button>
      ${local ? `<button type="button" class="button secondary" data-discard="${clean(session.id)}">Descartar borrador</button>` : ''}</div></div></details>`;
  }).join('') : '<p>Agrega una sesión para empezar la bitácora.</p>';
}

function addTask(task = {}) {
  const row = document.createElement('div');
  row.className = 'task-editor';
  row.innerHTML = `
    <label>Tarea<input name="tarea" maxlength="180" required value="${clean(task.title ?? '')}"></label>
    <label>Responsable<input name="responsable" maxlength="90" required value="${clean(task.owner ?? '')}"></label>
    <label>Fecha límite<input name="limite" type="date" value="${clean(task.due ?? '')}"></label>
    <label>Estado de la tarea<select name="estado-tarea"><option>Pendiente</option><option>En curso</option><option>Hecha</option></select></label>
    <button type="button" class="button secondary">Quitar tarea</button>`;
  row.querySelector('select').value = task.status ?? 'Pendiente';
  row.querySelector('button').addEventListener('click', () => {
    row.remove();
    byId('agregar-tarea').focus();
  });
  byId('tareas-editor').append(row);
  return row;
}

function showEditor(session = null) {
  editing = session?.id ?? null;
  editor.reset();
  byId('editor-titulo').textContent = session ? 'Editar sesión' : 'Nueva sesión';
  byId('ses-titulo').value = session?.title ?? '';
  byId('ses-fecha').value = session?.date ?? '';
  byId('ses-estado').value = session?.status ?? 'Por acordar';
  byId('ses-decisiones').value = session?.decisions.join('\n') ?? '';
  byId('tareas-editor').replaceChildren();
  for (const task of session?.tasks ?? []) addTask(task);
  editor.hidden = false;
  byId('editor-titulo').focus();
}

byId('nueva').addEventListener('click', () => showEditor());
byId('sesiones-lista').addEventListener('click', (event) => {
  const edit = event.target.closest('[data-edit]');
  if (edit) showEditor(visibleSessions().find(({id}) => id === edit.dataset.edit));
  const discard = event.target.closest('[data-discard]');
  if (!discard) return;
  if (discard.dataset.discard === editing) editor.hidden = true;
  try {
    saveDrafts(drafts.filter(({id}) => id !== discard.dataset.discard));
    byId('nueva').focus();
    statusLine.textContent = 'Borrador local descartado.';
  } catch {
    statusLine.textContent = 'El navegador no pudo descartar el borrador.';
  }
});
byId('agregar-tarea').addEventListener('click', () => addTask().querySelector('input').focus());
byId('cancelar-edicion').addEventListener('click', () => {
  editor.hidden = true;
  byId('nueva').focus();
});
editor.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = byId('ses-titulo').value.trim();
  const tasks = Array.from(byId('tareas-editor').children, (row) => ({
    title: row.querySelector('[name="tarea"]').value.trim(),
    owner: row.querySelector('[name="responsable"]').value.trim(),
    due: row.querySelector('[name="limite"]').value,
    status: row.querySelector('select').value,
  }));
  if (!title || tasks.some((task) => !task.title || !task.owner)) {
    statusLine.textContent = 'Completa el nombre de la sesión y el título y responsable de cada tarea.';
    statusLine.scrollIntoView({ block: 'nearest' });
    return;
  }
  const session = {
    id: editing ?? crypto.randomUUID(),
    title, date: byId('ses-fecha').value, status: byId('ses-estado').value,
    decisions: byId('ses-decisiones').value.split('\n').map((line) => line.trim()).filter(Boolean),
    tasks,
  };
  try {
    saveDrafts([...drafts.filter(({id}) => id !== session.id), session]);
    editor.hidden = true;
    byId('nueva').focus();
    statusLine.textContent = 'Borrador guardado en este navegador.';
  } catch {
    statusLine.textContent = 'El navegador no pudo guardar el borrador. Las respuestas siguen en el editor.';
    statusLine.scrollIntoView({ block: 'nearest' });
  }
});

function saveDrafts(next) {
  localStorage.setItem(storageKey, JSON.stringify(next));
  drafts = next;
  renderSessions();
}

byId('exportar').addEventListener('click', () => {
  const file = new Blob([`${JSON.stringify(drafts, null, 2)}\n`], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'borradores-sesiones-dogma.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

async function loadPublished() {
  try {
    const response = await fetch('./sesiones.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Sesiones no disponibles');
    const items = await response.json();
    if (!validSessions(items)) throw new Error('Formato de sesiones no válido');
    published = items;
    renderSessions();
  } catch {
    statusLine.textContent = 'No se pudo cargar el historial compartido. Puedes seguir usando tus borradores.';
  }
}
renderSessions();
loadPublished();
window.addEventListener('hashchange', navigate);
navigate();
